import json

ARCHIVO_JSON = "datos_climaticos.json"

def va_a_llover(metric, obs):
    humedad = obs.get("humidity")
    print(f"Humedad actual: {humedad}%")

    precip_actual = metric.get("precipRate")
    presion = metric.get("pressure")

    humedad = humedad if humedad is not None else 0
    precip_actual = precip_actual if precip_actual is not None else 0
    presion = presion if presion is not None else 1013

    if precip_actual > 0:
        return "Sí, está lloviendo ahora."
    elif humedad >= 80 and presion < 1005:
        return "Probablemente lloverá más tarde."
    else:
        return "No parece que vaya a llover hoy."

def main():
    try:
        with open(ARCHIVO_JSON, "r") as archivo:
            datos = json.load(archivo)

        obs = datos["observations"][0]
        metric = obs["metric"]

        prediccion = va_a_llover(metric, obs)

        print("Datos meteorológicos actuales:")
        for clave, valor in metric.items():
            print(f" - {clave}: {valor}")
        print(f" - humedad: {obs.get('humidity')}%") 

        print("\nPredicción de lluvia:")
        print(prediccion)

    except Exception as e:
        print("Error al leer o analizar los datos:", e)

if __name__ == "__main__":
    main()
