import json
import time
import os
from firebase import firebase
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler

#URL de Firebase Real Time Database
firebase_url = ""
db = firebase.FirebaseApplication(firebase_url, None)

json_path = "datos_climaticos.json"

def subir_datos_a_firebase():
    try:
        with open(json_path, "r") as archivo:
            contenido = json.load(archivo)

        obs = contenido["observations"][0]
        metric = obs["metric"]

        datos = {
            "temp": metric.get("temp"),
            "heatIndex": metric.get("heatIndex"),
            "dewpt": metric.get("dewpt"),
            "windChill": metric.get("windChill"),
            "windSpeed": metric.get("windSpeed"),
            "windGust": metric.get("windGust"),
            "humidity": obs.get("humidity"),
            "preassure": metric.get("pressure"),
            "precipRate": metric.get("precipRate"),
            "precipTotal": metric.get("precipTotal")
        }

        resultado = db.put("/", "registro1", datos)
        print("Datos actualizados en Firebase:", datos)

    except Exception as e:
        print("Error al procesar el JSON:", e)

class MiManejador(FileSystemEventHandler):
    def on_modified(self, event):
        if event.src_path.endswith("datos_climaticos.json"):
            print("Archivo modificado. Enviando datos...")
            subir_datos_a_firebase()

if __name__ == "__main__":
    event_handler = MiManejador()
    observer = Observer()
    observer.schedule(event_handler, path=os.path.dirname(os.path.abspath(json_path)), recursive=False)
    observer.start()
    print("🚀 Monitoreando cambios en:", json_path)

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
    observer.join()
