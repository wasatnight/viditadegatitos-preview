export const axes = [
  ['Independencia','Cercanía'],
  ['Observación','Curiosidad'],
  ['Constancia','Improvisación'],
  ['Perfil discreto','Expresividad'],
  ['Pausa','Equilibrio','Energía']
];

const prompts = [
`Por fin tienes una tarde libre. ¿Cómo la disfrutas?|A solas y sin pendientes|Con alguien que me hace sentir en casa
Llegas a una reunión. ¿Qué prefieres?|Encontrar un rincón cómodo|Saludar y buscar conversación
¿Qué te recarga después de una semana intensa?|Un rato a mi aire|Hablar con alguien de confianza
Cuando consigues algo que querías…|Me gusta saborearlo en privado|Me dan ganas de contárselo a alguien
Si sales a caminar, ¿qué te apetece más?|Ir a mi ritmo|Llevar buena compañía
En una casa de visita, ¿dónde acabas?|En el asiento más tranquilo|Cerca de quien está contando historias
¿Cómo te gusta organizar una tarde de descanso?|Me reservo tiempo para mí|Invito a alguien a compartirla
Si encuentras tu rincón favorito en una cafetería…|Me quedo con mi libro o mis pensamientos|Pienso con quién me gustaría volver
¿Cómo demuestras cariño normalmente?|Con pequeños detalles y espacio|Con tiempo juntos y mucha presencia`,
`Ves una puerta entreabierta en un lugar que conoces.|Primero miro desde donde estoy|Me acerco a ver qué hay
¿Qué te atrae de un lugar nuevo?|Entender cómo funciona|Descubrir qué hay detrás de cada esquina
Llega una caja misteriosa a casa.|Leo la etiqueta antes de abrirla|La abro para descubrir la sorpresa
Te recomiendan un platillo que nunca has probado.|Pregunto primero qué lleva|Lo pruebo y luego pregunto
¿Qué disfrutas más en un paseo?|Notar los detalles que otros no ven|Encontrar un camino que no conozco
Ves una actividad rara en el calendario.|Prefiero saber de qué se trata|Me apunto y averiguo sobre la marcha
¿Qué harías en un mercadito desconocido?|Doy una vuelta para ubicarme|Entro al primer puesto que me llama
Alguien te presta un juego nuevo.|Miro cómo juega antes de intentar|Empiezo a mover piezas y aprendo
Hay un cambio en tu rincón favorito.|Me fijo en qué cambió y por qué|Exploro qué puedo hacer ahora`,
`Tienes un domingo sin compromisos.|Conservo mis pequeños rituales|Voy decidiendo según se me antoje
Un plan cambia a última hora.|Busco una alternativa que se parezca|Aprovecho para hacer algo imprevisto
¿Cómo eliges qué cocinar?|Vuelvo a una receta que me encanta|Combino lo que tengo y veo qué sale
Te piden organizar una salida.|Armo una ruta y elijo algunos horarios|Dejo abierto el camino y vemos qué surge
Vuelves a un sitio que te gusta.|Pido lo que sé que disfruto|Pruebo algo diferente esta vez
¿Qué te hace sentir más a gusto en casa?|Tener mis cosas en su lugar|Mover cosas cuando me nace un cambio
¿Cómo encaras un proyecto creativo?|Lo voy construyendo paso a paso|Empiezo por la idea que me entusiasma ahora
Vas a pasar el día fuera.|Llevo lo necesario para lo que planeé|Empaco ligero y me adapto
¿Qué tipo de sorpresa elegirías?|Una que conozca mis gustos|Algo que nunca hubiera imaginado`,
`Alguien te hace reír mucho.|Se me nota en la sonrisa|Se entera toda la habitación
Recibes un regalo que te encanta.|Doy las gracias y lo guardo con cariño|Mi cara cuenta toda la historia
Cuando una canción te gusta…|La tarareo bajito|La canto con ganas
¿Cómo dices que algo te emocionó?|Lo cuento con calma a alguien cercano|Lo cuento con todos los detalles y gestos
Te ofrecen elegir un accesorio.|Algo sencillo que vaya conmigo|Algo con un toque que llame la atención
¿Cómo sueles entrar a un lugar nuevo?|Con calma, sin llamar mucho la atención|Se me nota en seguida que llegué
Ves una escena que te enternece.|La disfruto en silencio|Digo en voz alta lo adorable que es
Si contaras una anécdota…|Iría al detalle justo|Haría voces y todo
¿Cómo celebras una buena noticia?|Con un detalle pequeño y significativo|Con una reacción que nadie se pierde`,
`¿Qué harías si empieza a llover?|Me acomodo con una manta|Voy por un café y vuelvo|Me pongo las botas y salgo
¿Qué ritmo te pide el cuerpo al despertar?|Un comienzo lento|Moverme después de desayunar|Hacer algo antes de que se me vaya la mañana
Te dan una hora libre. ¿Qué eliges?|Una siesta o un libro|Un paseo sin prisa|Una actividad que me haga moverme
¿Qué plan te suena mejor hoy?|Quedarme en mi rincón favorito|Salir un rato y luego volver|Pasar el día haciendo cosas
¿Cómo prefieres una tarde de juego?|Algo tranquilo para pensar|Un rato de juego y un descanso|Varias rondas hasta que se haga tarde
Si vas a un parque, ¿qué te llama?|Una banca bajo el árbol|Dar la vuelta al sendero|Recorrerlo de punta a punta
¿Qué buscas después de comer?|Un lugar donde estirarme|Moverme un poco|Empezar otra actividad enseguida
¿Cómo describes tu día ideal?|Pocas cosas, bien disfrutadas|Un poco de calma y un poco de movimiento|Mucho por hacer y descubrir
Llega el fin de semana. ¿Qué energía traes?|Quiero apagar el reloj|Me apetece alternar planes y descansos|Tengo ganas de aprovechar cada hora`
];

export const questionBanks = prompts.map((bank, axis) =>
  bank.split('\n').map((line,index) => {
    const [text,...answers] = line.split('|');
    return {id:axis+'-'+index, text, axis, answers:answers.map((label,i)=>({label,value:axis===4?i-1:i?1:-1}))};
  })
);

// Each numbered combination occupies one of the 16 cells in its energy band.
const profiles = `persa|Persa|ddd0c7|a08a85|b88648|flat,long,solid|Melena abundante, cara redonda y hocico corto
azul-ruso|Azul ruso|8899ae|65758c|9bd780|slim,solid|Manto azul grisáceo y ojos verdes
britanico|Británico de pelo corto|8c9ab4|64758d|dba94c|round,solid|Cara redonda, mejillas llenas y pelo denso
bosque-noruega|Bosque de Noruega|977462|513d33|9eb56e|long,tuft,tabby|Gorguera gruesa, orejas con mechones y manto atigrado
cartujo|Cartujo|727f93|505a70|e4ae58|round,solid|Pelaje azul y ojos cobre
nebelung|Nebelung|9ba8bc|64768b|a6cc83|long,slim,solid|Pelaje azul largo con brillo plateado
exotico|Exótico de pelo corto|e5ae82|885844|d59855|flat,tabby|Cara achatada y manto corto y espeso
siberiano|Siberiano|b39a7e|6c5645|c5c26b|long,round,tabby|Mejillas llenas y abundante pelaje atigrado
manx|Manx|bba18c|725847|c5bd66|round,tailless,tabby|Cuerpo redondeado y silueta sin cola visible
birmano|Sagrado de Birmania|eee0c6|77605b|82b8e9|long,point,mittens|Máscara oscura, ojos azules y patitas blancas
angora|Angora turco|fff4e6|d2c0b7|81b9df|long,slim,odd|Pelaje claro y sedoso y ojos de distinto color
selkirk|Selkirk Rex|bf9fae|886d8d|c9b265|round,long,curl|Manto rizado y cabeza redonda
bombay|Bombay|48434e|2f2734|ecad42|round,solid|Manto negro y ojos cobrizos
ragdoll|Ragdoll|eee2d6|75667c|87aff1|long,point,blaze|Ojos azules, pelo largo y una V clara en la cara
ragamuffin|RagaMuffin|d8b89e|8a615b|9cc07d|long,round,bicolor|Silueta suave de pelo largo y pechera clara
himalayo|Himalayo|ead9ca|83665f|82bbef|flat,long,point|Cara redonda, manto claro y máscara de puntos oscuros
korat|Korat|8291a6|596c82|a7dc8b|heart,solid|Cara acorazonada con pelaje azul plateado
europeo|Europeo de pelo corto|a38b74|5f5148|b0bf6f|tabby|Rayas pardas y ojos verdes
bobtail-americano|Bobtail americano|c2a582|745544|d6bd6f|long,tuft,bob,tabby|Cola corta y pelaje moteado de bosque
van-turco|Van turco|fff4de|c47852|d1aa58|long,van|Cuerpo blanco con color en cabeza y cola
khao-manee|Khao Manee|fffaf0|d1bfc2|75b5e8|slim,odd|Manto blanco corto y ojos de distinto color
burmilla|Burmilla|e3dfdf|a7a0b0|8dc687|smoke|Manto plateado y ojos verdes bien delineados
laperm|LaPerm|d8ad87|ae755a|c9bb62|long,curl|Rizos sueltos y orejas erguidas
cymric|Cymric|bd8d6b|805643|cdb76b|long,round,tailless,bicolor|Variante de pelo largo y silueta sin cola visible
lykoi|Lykoi|9d969c|604f5d|d5b166|slim,roan|Pelaje entrecano e irregular, con el hocico descubierto
snowshoe|Snowshoe|d6b49b|765963|86bff0|point,blaze,mittens|Ojos azules, máscara y calcetines blancos
mestizo-tuxedo|Mestizo esmoquin|49404b|352a35|bdd575|tuxedo|Pecho y patas blancas sobre un manto oscuro
tonkines|Tonquinés|b89076|705059|73c3bb|slim,mink|Manto de contraste suave y ojos aguamarina
mestizo-carey|Mestizo carey|54404a|b86848|b9c369|tortie|Manchas entremezcladas de negro y naranja
burmes|Burmés|9a7465|684752|e6bd66|round,solid|Pelo satinado castaño y ojos dorados
mestizo-calico|Mestizo calicó|f4ead9|b96d44|b6c27b|long,calico|Pelaje tricolor con parches bien marcados
bobtail-japones|Bobtail japonés|f7eddf|b16e53|c6aa57|slim,bob,calico|Cola corta tipo pompón y manchas tricolores
mau-egipcio|Mau egipcio|bfbac3|665e73|99c881|slim,spots|Manchas oscuras sobre un fondo plateado
sokoke|Sokoke|a18165|625044|a3c676|slim,marbled|Cuerpo esbelto y dibujo atigrado jaspeado
somali|Somalí|cb8154|754553|aac16d|long,tuft,ticked|Cola de zorro y manto cobrizo con puntas oscuras
abisinio|Abisinio|c1855e|825249|bac572|slim,ticked|Orejas grandes y manto cálido con bandas de color
oriental|Oriental de pelo corto|bcb9ca|777a9b|a4cd80|slim,big,solid|Cara triangular, orejas muy grandes y cuerpo fino
ocicat|Ocicat|c4a083|785942|c4bd64|slim,spots|Manto canela de motas redondas
savannah|Savannah|d6ad73|695346|b8c771|slim,big,spots|Orejas altas, figura esbelta y manchas oscuras
bengala|Bengalí|cb945f|735043|aec36d|slim,rosettes|Manto dorado con rosetas
cornish|Cornish Rex|d4b2a5|a17982|b1bf67|slim,big,curl|Pelo corto ondulado y silueta delgada
siames|Siamés|eee0c3|6e5056|7ab0f0|slim,big,point|Ojos azules y puntas oscuras sobre manto claro
singapura|Singapura|e9cdb1|937161|a3ce7d|small,big,ticked|Cuerpo pequeño, orejas grandes y manto sepia
toyger|Toyger|d3995d|673e45|b4bf71|bold,tabby|Franjas oscuras y anchas sobre un manto anaranjado
devon|Devon Rex|e3c3ae|a58690|b4c77b|heart,big,curl|Orejas anchas y manto rizado suave
balines|Balinés|e6d9ce|81718d|84b7ee|slim,long,point|Cuerpo fino, ojos azules y cola con penacho
sphynx|Sphynx|dcaea6|ac7e92|a1c984|slim,big,naked|Piel visible, pliegues y orejas muy abiertas
maine-coon|Maine Coon|9a7a75|5d4151|b8c468|long,bold,tuft,tabby|Gran gorguera, cola tupida y orejas con mechones`;

export const cats = profiles.split('\n').map((line,index) => {
  const [id,name,base,shadow,eyes,features,appearance] = line.split('|');
  return {id,name,base:'#'+base,shadow:'#'+shadow,eyes:'#'+eyes,features:features.split(','),appearance,index};
});
