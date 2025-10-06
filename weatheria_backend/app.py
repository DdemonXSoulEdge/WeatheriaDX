from flask import Flask, jsonify
import weatheria1
import prediccion_lluvia

app = Flask(__name__)

@app.route("/")
def home():
    return {"msg": "🌦 WeatherIA API corriendo en Render"}

@app.route("/datos")
def obtener_datos():
    datos = weatheria1.obtener_datos()
    return jsonify(datos)

@app.route("/prediccion")
def prediccion():
    datos = weatheria1.obtener_datos()
    obs = datos["observations"][0]
    metric = obs["metric"]
    resultado = prediccion_lluvia.va_a_llover(metric, obs)
    return {"prediccion": resultado}

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
