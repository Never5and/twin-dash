"""Optional two-window relay. One room for this run. No persistent data."""
from threading import Lock
from secrets import randbits
from time import monotonic
import math
import re

SOFT_TIMEOUT = 1.65
SEAT_TIMEOUT = 4.5

def bounded(x, upper, default=0):
    return x if type(x) is int and 0 <= x <= upper else default

def finite(x, upper):
    return float(x) if type(x) in (int, float) and 0 <= x <= upper and math.isfinite(x) else 0

def blank(difficulty):
    return dict(z=0, v=0, tick=0, health=5 if difficulty=='easy' else 3, gems=0, clears=0, success=0, tests=0, bossWins=0, bossHits=0, bossTrials=0, stage=1)

def seat():
    return dict(who='', serial=0, at=-1e8, ready=False)

class Room:
    """Synchronize launch, pause, result and HUD. Driving remains local to each seat."""
    def __init__(self):
        self.lock = Lock()
        self.seats = [seat(), seat()]
        self.phase = 'home'
        self.cars, self.paints = [2,1], [0,1]
        self.map, self.assist, self.difficulty = 0,False,'easy'
        self.rev = self.round = self.seed = 0
        self.scores = [blank(self.difficulty) for _ in self.seats]
        self.base = self.target = 0.0
        self.reason = ''
    def online(self, now):
        return [bool(s['who']) and now - s['at'] < SOFT_TIMEOUT for s in self.seats]
    def set_phase(self, name):
        for s in self.seats:s['ready']=False
        self.reason = ''
        self.rev += 1
        self.phase = name
    def elapsed(self, now):
        return self.base + (max(0.0, now-self.target) if self.phase=='race' else 0)
    def pause(self, now, why):
        if self.phase == 'race':
            self.base = self.elapsed(now)
            self.set_phase('pause')
            self.reason = why
    def launch(self, now):
        if self.phase=='pause':
            self.target = now+(1.88 if self.base>.01 else 3.18)
        else:
            self.round += 1
            self.seed=randbits(32)
            self.target=now+3.25
            self.base=0
            self.scores=[blank(self.difficulty) for _ in self.seats]
        self.set_phase('race')
    def record(self, i, score, now):
        if not isinstance(score,dict):return
        old=self.scores[i]
        if not old['health']:return
        tick=bounded(score.get('tick'),1_000_000_000)
        if tick<old['tick'] or tick>self.elapsed(now)*120+45:return
        z=finite(score.get('z'),1e9)
        if z<old['z'] or z>(tick/120+0.25)*60:return
        # Accept only bounded numeric fields from a player, never HTML or user labels.
        info={'tick':tick,'z':z,'v':finite(score.get('v'),60)}
        for k in ('gems','clears','success','tests','bossWins','bossHits','bossTrials','stage'):
            info[k]=max(old[k],bounded(score.get(k),100_000_000))
        info['health']=min(old['health'],bounded(score.get('health'),5 if self.difficulty=='easy' else 3,old['health']))
        self.scores[i]=info
    def exchange(self, data, now=None):
        with self.lock:
            return self._exchange(data,monotonic() if now is None else now)
    def _exchange(self, data, now):
        if not isinstance(data,dict):return {'error':'bad'}
        who=data.get('who')
        i=bounded(data.get('i'),1,-1)
        serial=bounded(data.get('n'),1_000_000_000)
        if not isinstance(who,str) or not re.fullmatch('[a-zA-Z0-9]{12,48}',who) or i<0 or not serial:
            return {'error':'bad'}
        if self.phase=='race' and not all(self.online(now)):
            self.pause(now,'offline')
        me=self.seats[i]
        changed=me['who']!=who
        if changed:
            if me['who'] and now-me['at']<SEAT_TIMEOUT:return {'error':'busy'}
            if self.phase!='home':self.set_phase('home')
            self.seats[i]=me=seat()
            me['who']=who
        if serial<=me['serial']:return {'error':'old'}
        me.update(at=now,serial=serial)
        op=data.get('op')
        if op=='leave':
            self.seats[i]=seat()
            if self.phase!='home':self.set_phase('home')
            return {'left':True}
        connected=self.online(now)
        if self.phase=='home' and data.get('phase')=='home':
            car=bounded(data.get('car'),2,self.cars[i])
            paint=bounded(data.get('paint'),5,self.paints[i])
            if self.cars[i]!=car or self.paints[i]!=paint:
                me['ready']=False
            self.cars[i],self.paints[i]=car,paint
            if i==0:
                m=bounded(data.get('map'),3,self.map)
                assist=data.get('assist') is True
                difficulty=data.get('difficulty')
                if difficulty not in ('easy','fast'):difficulty=self.difficulty
                if (m,assist,difficulty)!=(self.map,self.assist,self.difficulty):
                    self.map,self.assist,self.difficulty=m,assist,difficulty
                    for s in self.seats:s['ready']=False
        if data.get('round')==self.round and self.phase in ('race','pause'):
            self.record(i,data.get('score'),now)
            if not any(p['health'] for p in self.scores):self.set_phase('result')
        current=data.get('rev')==self.rev and data.get('phase')==self.phase
        if op=='cancel' and current:
            me['ready']=False
        elif op=='home' and current and self.phase!='home':
            self.set_phase('home')
        elif op=='pause' and current:
            self.pause(now,'manual')
        elif op=='ready' and current and self.phase in ('home','pause','result'):
            # A second screen must have seen the same course settings before launch.
            if self.phase!='home' or (self.map==data.get('map') and self.assist==data.get('assist') and self.difficulty==data.get('difficulty')):
                me['ready']=not me['ready']
                if all(connected) and all(s['ready'] for s in self.seats):
                    self.launch(now)
        elif op=='claim' and current and self.phase=='race':
            a,b=self.scores[i],self.scores[1-i]
            if a['health'] and not b['health'] and int(a['z'])>int(b['z']):
                self.set_phase('result')
        if self.phase in ('home','pause','result'):
            for j in range(2):
                if not connected[j]:self.seats[j]['ready']=False
        return {'phase':self.phase,'rev':self.rev,'round':self.round,'seed':self.seed,
                'cars':self.cars[:],'paints':self.paints[:],'map':self.map,'assist':self.assist,'difficulty':self.difficulty,
                'ready':[s['ready'] for s in self.seats],'online':connected,'why':self.reason,
                'delay':max(0,self.target-now) if self.phase=='race' else 0.0,
                'elapsed':self.elapsed(now),'scores':[s.copy() for s in self.scores]}

