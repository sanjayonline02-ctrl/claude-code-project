// longitude, latitude -> place on the painted map
export const MAP={x0:17,y0:10,nx:8,ny:6,u:560};         // u: plate units per tile
export const geo=(lo,la)=>{const n=32,x=(lo+180)/360*n,y=(1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2*n;return[(x-MAP.x0)*MAP.u,(y-MAP.y0)*MAP.u];};
