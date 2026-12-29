import json,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','contenido')
def g(t,s,d):
    f=os.path.join(R,t,s+'.json')
    if not os.path.exists(f): json.dump(d,open(f,'w',encoding='utf8'),ensure_ascii=False,indent=1)
V=[('los-espiritus-jugo-lunario','Los Espíritus tocan «Jugo» en el Lunario','Los Espíritus','Lunario del Auditorio Nacional, CDMX','ITtLB26DSGw','2026-04-25T13:10'),
('roberto-carlos-concavo-y-convexo-arena-cdmx','Roberto Carlos canta «Cóncavo y convexo» en la Arena CDMX','Roberto Carlos','Arena CDMX','_JFDcxIsDNE','2026-03-16T00:23'),
('oasis-mexico-aun-no-lo-supero','Oasis en México: aún no lo supero','Oasis','Ciudad de México','W_SGUjuO9qc','2025-11-30T23:10'),
('oasis-roll-with-it-estadio-gnp','Oasis: «Roll With It» desde el Estadio GNP Seguros','Oasis','Estadio GNP Seguros, CDMX','BJ0TLNiQ5j8','2025-10-01T02:13'),
('alejandra-guzman-arena-cdmx','Alejandra Guzmán: «Hacer el amor con otro» en la Arena CDMX','Alejandra Guzmán','Arena CDMX','ibAqmjZh_5I','2025-07-07T07:32'),
('the-b-52s-langosta-mexico','The B-52’s y su «Langosta» en México','The B-52’s','México','AmTatAA6vfY','2025-05-22T23:07'),
('kakkmaddafakka-restless-foro-indie-rocks','Kakkmaddafakka toca «Restless» en el Foro Indie Rocks','Kakkmaddafakka','Foro Indie Rocks, CDMX','pOTSQHRiWaY','2025-04-03T11:19'),
('morodo-tu-eres-como-el-fuego','Morodo: «Tú eres como el fuego», en vivo','Morodo','Ciudad de México','9NbAj9khI5I','2025-03-24T01:05')]
for s,t,a,l,v,f in V:
    g('notas',s,dict(estado='publicada',seccion='conciertos',titulo=t,resumen=f'Video en vivo grabado por La Rockola en el Tiempo. {l}.',texto=f'Así sonó {a} en vivo. Dale play y revive el momento con la cámara de La Rockola en el Tiempo.\n\n¿Estuviste ahí? Cuéntanos cómo lo viviste en nuestras redes: tu recuerdo puede aparecer en La Voz del Fan.',artista=a,lugar=l,video=f'https://www.youtube.com/watch?v={v}',foto='',galeria=[],credito='',autor='La Rockola en el Tiempo',fecha=f))
for s,t,r,x,d in [('nace-elvis-presley','Nace Elvis Presley','El 8 de enero de 1935 nació en Tupelo, Misisipi, el Rey del rock and roll.','El 8 de enero de 1935 nació en Tupelo, Misisipi, Elvis Presley. ¿Cuál de sus canciones pondrías primero en la rockola?','1935-01-08'),
('nace-jimmy-page','Nace Jimmy Page','El 9 de enero de 1944 nació el guitarrista y fundador de Led Zeppelin.','El 9 de enero de 1944 nació en Heston, Inglaterra, Jimmy Page, guitarrista y fundador de Led Zeppelin.','1944-01-09'),
('nace-aretha-franklin','Nace Aretha Franklin','El 25 de marzo de 1942 nació la Reina del Soul.','El 25 de marzo de 1942 nació en Memphis, Tennessee, Aretha Franklin, la Reina del Soul y la primera mujer en entrar al Salón de la Fama del Rock and Roll.','1942-03-25')]:
    g('notas',s,dict(estado='publicada',seccion='efemerides',titulo=t,resumen=r,texto=x,artista='',lugar='',video='',foto='',galeria=[],credito='',autor='La Rockola en el Tiempo',fecha='2025-01-02T09:00',dia=d))
for s,a,l,f,h,p in [('ejemplo-festival','EJEMPLO: tu festival aquí','Recinto de ejemplo','2027-03-13','14:00','Desde $900'),('ejemplo-concierto','EJEMPLO: tu concierto aquí','Foro de ejemplo','2027-02-19','20:30','$650'),('ejemplo-tocada','EJEMPLO: tocada de barrio','Bar de ejemplo','2027-01-30','21:00','Entrada libre')]:
    g('eventos',s,dict(estado='publicada',titulo=a,lugar=l,ciudad='Ciudad de México',fecha=f,hora=h,precio=p,boletos='',texto='Este evento es de muestra. Bórralo u ocúltalo desde el panel cuando agregues el primero de verdad.',foto='',ejemplo=True))
json.dump(dict(nombre='La Rockola en el Tiempo',lema='Formemos una gran comunidad musical',descripcion='Conciertos, festivales, efemérides y nuevos talentos contados desde la Ciudad de México.',url='https://badfortun.github.io/larockolaeneltiempo',repo='Badfortun/larockolaeneltiempo',enPruebas=True,redes=dict(Instagram='https://www.instagram.com/larockolaeneltiempo/',YouTube='https://www.youtube.com/@larockolaeneltiempo',Facebook='https://www.facebook.com/larockolaeneltiempo/')),open(os.path.join(R,'sitio.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1)
