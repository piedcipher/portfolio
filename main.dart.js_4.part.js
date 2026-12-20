((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var A,B={BV:function BV(d,e,f){this.a=d
this.b=e
this.$ti=f},w4:function w4(d,e,f,g,h,i){var _=this
_.k3=d
_.k4=e
_.ok=f
_.ay=_.ax=null
_.a=g
_.b=0
_.e=h
_.f=0
_.r=null
_.w=!0
_.y=_.x=null
_.z=0
_.as=_.Q=null
_.$ti=i},Gs:function Gs(d,e,f,g,h,i,j){var _=this
_.D=d
_.n=e
_.ad=f
_.n$=g
_.dy=h
_.b=_.fy=null
_.c=0
_.y=_.d=null
_.z=!0
_.Q=null
_.as=!1
_.at=null
_.ay=$
_.ch=i
_.CW=!1
_.cx=$
_.cy=!0
_.db=!1
_.dx=$
_.$ti=j},
aTq(d,e,f){return new B.BU(e,d,null,f.h("BU<0>"))},
BU:function BU(d,e,f,g){var _=this
_.e=d
_.c=e
_.a=f
_.$ti=g},
aW7(d,e){return new A.dV(new B.ami(0,e,d),null)},
ami:function ami(d,e,f){this.a=d
this.b=e
this.c=f},
FE:function FE(d,e,f,g,h,i){var _=this
_.c=d
_.d=e
_.e=f
_.f=g
_.r=h
_.a=i},
Nd:function Nd(d,e){this.a=d
this.b=e},
aKA:function aKA(d,e,f,g){var _=this
_.d=d
_.e=e
_.f=f
_.a=g
_.b=null}},C
A=c[0]
B=a.updateHolder(c[15],B)
C=c[34]
B.BV.prototype={
k(d){return"AnnotationEntry(annotation: "+this.a.k(0)+", localPosition: "+this.b.k(0)+")"}}
B.w4.prototype={
iq(d,e,f,g){var x,w,v=this,u=v.p8(d,e,!0,g),t=d.a,s=t.length
if(s!==0)return u
s=v.k4
if(s!=null){x=v.ok
w=x.a
x=x.b
s=!new A.z(w,x,w+s.a,x+s.b).q(0,e)}else s=!1
if(s)return u
if(A.b9(v.$ti.c)===A.b9(g))t.push(new B.BV(g.a(v.k3),e.Y(0,v.ok),g.h("BV<0>")))
return u}}
B.Gs.prototype={
sp(d){if(this.D.i(0,d))return
this.D=d
this.az()},
sa8N(d){return},
aN(d,e){var x=this,w=x.D,v=x.gu(),u=new B.w4(w,v,e,A.q(y.B,y.k),A.ae(y.e),x.$ti.h("w4<1>"))
x.ad.saD(u)
d.kR(u,A.f1.prototype.geR.call(x),e)},
l(){this.ad.saD(null)
this.f9()},
gkr(){return!0}}
B.BU.prototype={
aL(d){var x=this.$ti
x=new B.Gs(this.e,!0,A.ae(x.h("w4<1>")),null,new A.aI(),A.ae(y.d),x.h("Gs<1>"))
x.aK()
x.saZ(null)
return x},
aQ(d,e){e.sp(this.e)
e.sa8N(!0)}}
B.FE.prototype={
I(d){var x=this,w=d.a5(y.o).w,v=A.c([],y.u),u=x.c
if(u!=null)v.push(A.T0(u,C.kX))
u=x.d
if(u!=null)v.push(A.T0(u,C.kY))
u=x.e
if(u!=null)v.push(A.T0(u,C.kZ))
return new A.wO(new B.aKA(x.f,x.r,w,null),v,null)}}
B.Nd.prototype={
F(){return"_ToolbarSlot."+this.b}}
B.aKA.prototype={
Pq(d){var x,w,v,u,t,s,r,q,p,o,n,m=this
if(m.b.j(0,C.kX)!=null){x=d.a
w=d.b
v=m.cU(C.kX,new A.a3(0,x,w,w)).a
switch(m.f.a){case 0:x-=v
break
case 1:x=0
break
default:x=null}m.e_(C.kX,new A.f(x,0))}else v=0
if(m.b.j(0,C.kZ)!=null){u=m.cU(C.kZ,A.Pz(d))
switch(m.f.a){case 0:x=0
break
case 1:x=d.a-u.a
break
default:x=null}t=u.a
m.e_(C.kZ,new A.f(x,(d.b-u.b)/2))}else t=0
if(m.b.j(0,C.kY)!=null){x=d.a
w=m.e
s=Math.max(x-v-t-w*2,0)
r=m.cU(C.kY,A.Pz(d).ayu(s))
q=v+w
if(m.d){p=r.a
o=(x-p)/2
n=x-t
if(o+p>n)o=n-p-w
else if(o<q)o=q}else o=q
switch(m.f.a){case 0:x=x-r.a-o
break
case 1:x=o
break
default:x=null}m.e_(C.kY,new A.f(x,(d.b-r.b)/2))}},
me(d){return d.d!==this.d||d.e!==this.e||d.f!==this.f}}
var z=a.updateTypes([])
B.ami.prototype={
$1(d){var x=A.b3(d,null,y.x).w
return A.tE(this.c,x.MH(x.gcg().D9(0,this.b,this.a)))},
$S:627};(function inheritance(){var x=a.inherit
x(B.BV,A.H)
x(B.w4,A.cY)
x(B.Gs,A.nr)
x(B.BU,A.aL)
x(B.ami,A.eb)
x(B.FE,A.a5)
x(B.Nd,A.kS)
x(B.aKA,A.Fl)})()
A.hl(b.typeUniverse,JSON.parse('{"w4":{"cY":[],"e0":[]},"Gs":{"A":[],"aD":["A"],"B":[],"ak":[]},"BU":{"aL":[],"aq":[],"e":[]},"FE":{"a5":[],"e":[]}}'))
var y={d:A.V("cY"),o:A.V("ed"),u:A.V("p<e>"),e:A.V("e0"),x:A.V("f_"),B:A.V("l"),k:A.V("~()")};(function constants(){C.Dv=new A.nF(3,"drawerButton")
C.f1=new A.c2(5,"scrolledUnder")
C.kX=new B.Nd(0,"leading")
C.kY=new B.Nd(1,"middle")
C.kZ=new B.Nd(2,"trailing")})()};
(a=>{a["3FqfB6Tu33s1XyU8myeXUnlKV6g="]=a.current})($__dart_deferred_initializers__);