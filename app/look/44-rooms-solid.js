// The Great Hall is open to a vault now, up inside the keep: the undersides of
// the tower that stood on its ceiling would hang across it, so they come out.
let cut=0; for(const k in bins)for(const g of bins[k]){ const P=g.attributes.position, N=g.attributes.normal, I=g.index; if(!P||!N||!I)continue; if(!g.boundingBox)g.computeBoundingBox(); const B=g.boundingBox; if(B.min.x>11||B.max.x<-11||B.min.z>13||B.max.z<-13||B.min.y>17||B.max.y<6.4)continue;
  for(let i=0;i<I.count;i+=3){ const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2), y=P.getY(a); if(y<6.4||y>17||N.getY(a)>-.9||Math.abs(P.getY(b)-y)+Math.abs(P.getY(c)-y)>.2)continue; const xs=[P.getX(a),P.getX(b),P.getX(c)], zs=[P.getZ(a),P.getZ(b),P.getZ(c)]; if(Math.min(...xs)>11||Math.max(...xs)<-11||Math.min(...zs)>13||Math.max(...zs)<-13)continue; I.setX(i+1,a); I.setX(i+2,a); cut++; } }
// What stands on the floor of a hall besides its furniture, and is walked round:
// x and z from the middle of the room, and how wide. app/look/56 draws them.
const CORNER=(a,b)=>[[-a,b],[a,b]];
LOOK.hallSolids={
  'The Great Hall':[...[-7.5,-1.3,4.9,11.1].flatMap(z=>[[-12.3,z,.62],[12.3,z,.62]])],
  'The Moon Archive':CORNER(8.8,6.7),'The Eastwall Scriptorium':CORNER(8.8,6.7),'The Cold Assay':CORNER(8.8,6.7),'The Northwatch Guild':[[8.8,6.7]],'The Westwall Refuge':[[-8.8,6.7]],
  "The Lamplighters' Hall":CORNER(8.8,6.8),"Ferrier's Yard":CORNER(8.8,6.8),'Pilgrim Shrine':CORNER(7.7,6.1),'The New Chapel':[[-8.2,6.7]],
  'The Cinder and Keg':CORNER(9.8,7.2),'The Wayhouse':CORNER(9.8,7.2),"The Drovers' Rest":[[9.8,7.2]],'The Southgate Rest':[[-8.8,6.7]],'The Gilded Finch':[]
};
for(const door of interiorDoors)for(const [x,z,r=.5] of LOOK.hallSolids[door.name]||[])addCollider(door.cx+x,door.cz+z,r);
LOOK.report.rooms={cut};
