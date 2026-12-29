import librosa,numpy as np,json,sys
y,sr=librosa.load(sys.argv[1],sr=22050); D=librosa.stft(y,n_fft=2048,hop_length=735); H,_=librosa.decompose.hpss(D,margin=2)
f=librosa.fft_frequencies(sr=sr); e=np.abs(H)[(f>350)&(f<3200)].sum(0); e=np.convolve(e,np.ones(2)/2,'same'); lo,hi=np.percentile(e,8),np.percentile(e,95)
json.dump([round(float(v),3) for v in np.clip((e-lo)/(hi-lo),0,1)],open(sys.argv[2],'w')); print(len(e))
