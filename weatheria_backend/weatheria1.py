import requests
import json
import time
from datetime import datetime

#API-KEY de Wunderground
API_KEY = ""
#ID de la estacion
STATION_ID = "IPINAL37"
ARCHIVO_JSON = "datos_climaticos.json"

def obtener_datos():
    url = f"https://api.weather.com/v2/pws/observations/current?stationId={STATION_ID}&format=json&units=m&apiKey={API_KEY}"
    response = requests.get(url)

    if response.status_code == 200:
        datos = response.json()

        datos['local_timestamp'] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        with open(ARCHIVO_JSON, "w", encoding="utf-8") as archivo:
            json.dump(datos, archivo, indent=4, ensure_ascii=False)

        print(f"[{datos['local_timestamp']}] Archivo JSON actualizado correctamente.")
    else:
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Error: {response.status_code}")

while True:
    obtener_datos()
    time.sleep(60) 
    ## Usar 1800 para tiempos extensos
