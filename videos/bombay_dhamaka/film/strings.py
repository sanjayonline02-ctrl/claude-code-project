"""Extra music layers that phone speakers can play: a string section and a tanpura, both synthesised."""
import numpy as np
from scipy.signal import butter,sosfilt,lfilter
SR=44100;R=np.random.default_rng(23);hz=lambda m:440*2**((m-69)/12)
def _f(x,lo,hi):
    if lo:x=sosfilt(butter(1,lo,'high',fs=SR,output='sos'),x)
    return sosfilt(butter(2,hi,'low',fs=SR,output='sos'),x)
def section(m,d,bright=1.0,att=.7):
    """six players a little out of tune with each other, stereo"""
    n=int((d+1.6)*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for k in range(6):
        w=R.uniform(4.6,5.8);f=hz(m)*2**(R.normal(0,5)/1200)*(1+.0032*np.sin(2*np.pi*w*t+R.uniform(0,6))*np.clip(t/1.0-.3,0,1))
        p=(np.cumsum(f)/SR+R.uniform())%1;s=2*p-1;a=np.pi/4*(1+(-1)**k*(.25+.12*k));o[:,0]+=s*np.cos(a);o[:,1]+=s*np.sin(a)
    e=(np.clip(t/att,0,1)**1.4*np.clip((d+1.3-t)/1.3,0,1)**1.6*(.82+.18*np.sin(np.pi*np.clip(t/d,0,1))))[:,None]
    for i in(0,1):o[:,i]=_f(o[:,i],180,1500+1500*bright)
    return (o*e/9).astype(np.float32)
_T={}
def tanpura(m,d=4.5):
    """a plucked string with the slow buzzing bloom of a curved bridge"""
    if m not in _T:
        n=int(d*SR);t=np.arange(n)/SR;f=hz(m);x=np.zeros(n)
        for k in range(1,26):
            if f*k<5200:x+=np.sin(2*np.pi*f*k*t*(1+.00004*k*k)+k)*np.exp(-t*(.55+.035*k))*np.exp(-((k-3-9*np.exp(-t*1.3))/6.5)**2)/(1+.05*k)
        x*=np.clip(t/.012,0,1)*np.clip((d-t)/.6,0,1);_T[m]=(x/np.abs(x).max()).astype(np.float32)
    return _T[m]
