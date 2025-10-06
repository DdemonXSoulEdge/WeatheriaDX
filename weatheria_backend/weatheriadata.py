import json
import time
import os
from datetime import datetime
from firebase import firebase
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
from tabulate import tabulate

#URL de Firebase Real Time Database
firebase_url = ""
db = firebase.FirebaseApplication(firebase_url, None)

json_path = "datos_climaticos.json"
historial_path = "historial.json"

if os.path.exists(historial_path):
    with open(historial_path, "r") as f:
        historial = json.load(f)
else:
    historial = []

def subir_y_guardar_datos():
    try:
        with open(json_path, "r") as archivo:
            contenido = json.load(archivo)

        obs = contenido["observations"][0]
        metric = obs["metric"]

        datos = {
            "fecha": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "temperatura": {
                "temp": metric.get("temp"),
                "sensacion_termica": metric.get("heatIndex"),
                "punto_rocio": metric.get("dewpt"),
                "enfriamiento_viento": metric.get("windChill")
            },
            "viento": {
                "velocidad": metric.get("windSpeed"),
                "rafagas": metric.get("windGust")
            },
            "presion": {
                "presion": metric.get("pressure")
            },
            "precipitacion": {
                "tasa": metric.get("precipRate"),
                "total": metric.get("precipTotal"),
            },
            "Humedad" :{
                "humedad": obs.get("humidity")
            }
        }

        historial.append(datos)
        with open(historial_path, "w") as f:
            json.dump(historial, f, indent=4)

        db.post("/registros", datos)

        print("Datos guardados y enviados a Firebase")
        mostrar_tabla(datos)

    except Exception as e:
        print("Error al procesar el JSON:", e)

def mostrar_tabla(datos):
    tabla = []
    for categoria, valores in datos.items():
        if categoria == "fecha":
            continue
        for clave, valor in valores.items():
            tabla.append([categoria.capitalize(), clave, valor])

    print("\nDatos Meteorológicos:")
    print(tabulate(tabla, headers=["Categoría", "Métrica", "Valor"], tablefmt="fancy_grid"))

class MiManejador(FileSystemEventHandler):
    def on_modified(self, event):
        if event.src_path.endswith("datos_climaticos.json"):
            print("Archivo modificado. Procesando...")
            subir_y_guardar_datos()

if __name__ == "__main__":
    event_handler = MiManejador()
    observer = Observer()
    observer.schedule(event_handler, path=os.path.dirname(os.path.abspath(json_path)), recursive=False)
    observer.start()
    print("Monitoreando cambios en:", json_path)

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
    observer.join()
