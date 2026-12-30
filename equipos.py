# id | nombre | alias (football-data y openfootball) separados por ;
T = """alaves|Alavés|Alaves;Deportivo Alavés;Alavés
athletic|Athletic Club|Ath Bilbao;Athletic Club;Athletic
atletico|Atlético de Madrid|Ath Madrid;Club Atlético de Madrid;Atlético de Madrid
barcelona|Barcelona|Barcelona;FC Barcelona
betis|Real Betis|Betis;Real Betis Balompié;Real Betis
celta|Celta de Vigo|Celta;RC Celta de Vigo;Celta de Vigo
deportivo|Deportivo|La Coruna;Deportivo La Coruña;RC Deportivo La Coruña;Deportivo de la Coruña
elche|Elche|Elche;Elche CF
espanyol|Espanyol|Espanol;RCD Espanyol de Barcelona;Espanyol
getafe|Getafe|Getafe;Getafe CF
levante|Levante|Levante;Levante UD
malaga|Málaga|Malaga;Málaga CF;Málaga
osasuna|Osasuna|Osasuna;CA Osasuna
racing|Racing de Santander|Santander;Racing Santander;Real Racing Club de Santander;Racing de Santander
rayo|Rayo Vallecano|Vallecano;Rayo Vallecano de Madrid;Rayo Vallecano
real-madrid|Real Madrid|Real Madrid;Real Madrid CF
real-sociedad|Real Sociedad|Sociedad;Real Sociedad de Fútbol;Real Sociedad
sevilla|Sevilla|Sevilla;Sevilla FC
valencia|Valencia|Valencia;Valencia CF
villarreal|Villarreal|Villarreal;Villarreal CF
girona|Girona|Girona;Girona FC
mallorca|Mallorca|Mallorca;RCD Mallorca
oviedo|Real Oviedo|Oviedo;Real Oviedo;Oviedo
almeria|Almería|Almeria;UD Almería;Almería
granada|Granada|Granada;Granada CF
cadiz|Cádiz|Cadiz;Cádiz CF;Cádiz
leganes|Leganés|Leganes;CD Leganés;Leganés
valladolid|Valladolid|Valladolid;Real Valladolid CF;Real Valladolid
las-palmas|Las Palmas|Las Palmas;UD Las Palmas;UD Las Palmas
albacete|Albacete|Albacete
burgos|Burgos|Burgos;Burgos CF
castellon|Castellón|Castellon;CD Castellón;Castellón
ceuta|Ceuta|Ceuta;AD Ceuta FC
andorra|Andorra|Andorra;FC Andorra
cordoba|Córdoba|Cordoba;Córdoba CF;Córdoba
eibar|Eibar|Eibar;SD Eibar
sporting|Sporting de Gijón|Sp Gijon;Sporting Gijón;Sporting de Gijón
real-sociedad-b|Real Sociedad B|Sociedad B;Real Sociedad B;Sanse
huesca|Huesca|Huesca;SD Huesca
mirandes|Mirandés|Mirandes;CD Mirandés
zaragoza|Zaragoza|Zaragoza;Real Zaragoza
cultural|Cultural Leonesa|Cultural Leonesa;Leonesa
eldense|Eldense|Eldense;CD Eldense
tenerife|Tenerife|Tenerife;CD Tenerife
cartagena|Cartagena|Cartagena;FC Cartagena
ferrol|Racing de Ferrol|Ferrol;Racing Ferrol
alcorcon|Alcorcón|Alcorcon;AD Alcorcón
amorebieta|Amorebieta|Amorebieta;SD Amorebieta
sabadell|Sabadell|Sabadell;CE Sabadell
celta-b|Celta Fortuna|Celta B;Celta Fortuna;Celta de Vigo B
villarreal-b|Villarreal B|Villarreal B"""
TEAMS=[(a,b,c.split(';')) for a,b,c in (l.split('|') for l in T.splitlines())]
ALIAS={x:a for a,b,c in TEAMS for x in c}
