"""Twin Dash local game server. Python 3.9+. Trusted private Wi-Fi only."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from ipaddress import ip_address,ip_network
import argparse
import json
import secrets
import socket
import sys

# Python's isolated mode omits the script's own directory from sys.path.
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT))
from room import Room

PRIVATE=tuple(ip_network(n) for n in ('10.0.0.0/8','172.16.0.0/12','192.168.0.0/16'))
def private(ip):
    try:
        addr=ip_address(ip)
        return any(addr in n for n in PRIVATE)
    except ValueError:
        return False
def candidates():
    try:
        found=socket.getaddrinfo(socket.gethostname(),None,socket.AF_INET,socket.SOCK_STREAM)
        return sorted({x[4][0] for x in found if private(x[4][0])})
    except OSError:
        return []
class Handler(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    server_version='TwinDash'
    sys_version=''
    def log_message(self,*args):
        pass
    def setup(self):
        super().setup()
        self.connection.settimeout(6)
    def route(self):
        parts=urlsplit(self.path)
        if parts.query or parts.netloc or parts.scheme:return None
        if not parts.path.startswith(self.server.mount):return None
        return parts.path[len(self.server.mount):]
    def answer(self,status,payload=b'',mime='text/plain; charset=utf-8'):
        self.send_response(status)
        self.send_header('Content-Type',mime)
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(payload)))
        self.end_headers()
        if self.command!='HEAD':
            try:self.wfile.write(payload)
            except (BrokenPipeError,ConnectionResetError,TimeoutError):pass
    def bad(self,status=404):
        self.close_connection=True
        self.answer(status,'请使用电脑启动窗口里显示的完整网址。'.encode())
    def accepted(self):
        host=self.headers.get('Host','')
        if host not in self.server.hosts:return False
        origin=self.headers.get('Origin')
        return origin is None or origin=='http://'+host
    def do_GET(self):
        if not self.accepted():return self.bad(403)
        if self.path==self.server.mount[:-1]:
            self.send_response(307);self.send_header('Location',self.server.mount)
            self.send_header('Content-Length','0');self.end_headers();return
        path=self.route()
        if path=='':return self.answer(200,self.server.entry,'text/html; charset=utf-8')
        if path in ('game','p1','p2'):
            return self.answer(200,self.server.game,'text/html; charset=utf-8')
        self.bad()
    do_HEAD=do_GET
    def do_POST(self):
        if self.route()!='state':return self.bad()
        if not self.accepted():return self.bad(403)
        if self.headers.get_content_type()!='application/json' or self.headers.get('Transfer-Encoding'):
            return self.bad(415)
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=1750:return self.bad(413)
            obj=json.loads(self.rfile.read(size).decode('utf-8'))
        except (ValueError,UnicodeError,RecursionError,TimeoutError):
            return self.bad(400)
        payload=self.server.room.exchange(obj)
        self.answer(200,json.dumps(payload,separators=(',',':')).encode('ascii'),'application/json')

class Host(ThreadingHTTPServer):
    daemon_threads=True
    allow_reuse_address=False
    def __init__(self,ip,port):
        if ip!='127.0.0.1' and not private(ip):raise ValueError('请选择本机的局域网 IPv4 地址。')
        self.game=(ROOT/'game.html').read_bytes()
        self.entry=(ROOT/'index.html').read_bytes()
        self.room=Room()
        self.mount='/'+str(100000+secrets.randbelow(900000))+'/'
        super().__init__((ip,port),Handler)
        addr=self.server_address
        self.hosts={addr[0]+':'+str(addr[1])}
        if addr[0]=='127.0.0.1':self.hosts.add('localhost:'+str(addr[1]))
        self.url='http://'+addr[0]+':'+str(addr[1])+self.mount
    def verify_request(self,request,addr):
        return addr[0]=='127.0.0.1' or private(addr[0])
    def handle_error(self,request,client_address):
        if not isinstance(sys.exc_info()[1],(BrokenPipeError,ConnectionResetError,ConnectionAbortedError,TimeoutError)):
            super().handle_error(request,client_address)
def main():
    parser=argparse.ArgumentParser(description='双线飞驰 · 车机局域网')
    group=parser.add_mutually_exclusive_group()
    group.add_argument('--local',action='store_true',help='仅本机浏览器可用')
    group.add_argument('--address',help='本机连接到车机所在 Wi-Fi 的私有 IPv4 地址')
    parser.add_argument('--port',type=int,default=8796)
    args=parser.parse_args()
    if not 0<=args.port<65536:parser.error('端口无效')
    ip='127.0.0.1' if args.local else args.address
    if not ip:
        ips=candidates()
        if len(ips)>1:
            print('找到多个网络。请选择和车机在同一局域网的地址。')
            for k,s in enumerate(ips,1):print(' ',k,s)
            answer=input('输入序号，按回车确认 > ').strip()
            if not answer.isdecimal() or not 1<=int(answer)<=len(ips):
                print('没有选择可用地址。');return 1
            ip=ips[int(answer)-1]
        elif ips:ip=ips[0]
        else:
            print('未找到局域网 IPv4 地址。请检查网络，或在本机直接打开 game.html。')
            print('在本机测试两个窗口可加 --local。')
            return 1
    try:
        with Host(ip,args.port) as game:
            print('\n  双线飞驰  /  TWIN DASH\n')
            print('  仅本机访问' if ip=='127.0.0.1' else '  局域网入口')
            print('  '+game.url+'\n',flush=True)
            print('  在同一可信局域网打开上面的网址，选单窗口或分别选 P1、P2。')
            print('  仅供安全驻车时使用。地址包含本次会话编号，请勿公开。')
            print('  保持此窗口打开，按 Ctrl+C 停止。\n')
            game.serve_forever(poll_interval=.3)
    except (KeyboardInterrupt,EOFError):
        print('\n已停止。')
    except (ValueError,OSError) as e:
        print('未能启动。请确认已完整解压，检查本机地址和端口是否可用。',e)
        return 1
    return 0
if __name__=='__main__':
    raise SystemExit(main())

