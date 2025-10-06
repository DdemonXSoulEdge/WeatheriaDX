import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  RefreshControl, 
  ScrollView,
  Dimensions,
  Animated,
  TouchableOpacity
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { db, ref, get } from "../firebaseConfig";

const { width, height } = Dimensions.get('window');

export default function DashboardScreen() {
  const [datos, setDatos] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  const obtenerDatos = async () => {
    try {
      setError(null);
      console.log("Obteniendo datos del clima...");
      
      const snapshot = await get(ref(db, "/registro1"));
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        console.log("Datos obtenidos:", data);
        setDatos(data);
        
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start();
      } else {
        console.log("No hay datos disponibles en Firebase.");
        setError("No hay datos disponibles");
      }
    } catch (error) {
      console.error("Error:", error);
      setError(`Error de conexión: ${error.message}`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    obtenerDatos();
  };

  useEffect(() => {
    obtenerDatos();
    const intervalo = setInterval(obtenerDatos, 30000); // Cada 30 segundos
    return () => clearInterval(intervalo);
  }, []);

  const getWeatherIcon = (temp) => {
    if (temp === undefined || temp === null) return "cloud-outline";
    if (temp > 30) return "sunny";
    if (temp > 20) return "partly-sunny";
    if (temp > 10) return "cloudy";
    return "snow";
  };

  const getTemperatureColor = (temp) => {
    if (temp === undefined || temp === null) return "#666";
    if (temp > 35) return "#ff4444";
    if (temp > 30) return "#ff8800";
    if (temp > 25) return "#ffaa00";
    if (temp > 20) return "#00aa00";
    if (temp > 15) return "#0088ff";
    if (temp > 10) return "#0066cc";
    return "#4444ff";
  };

  const formatTimestamp = () => {
    // Como tu backend no tiene timestamp, ponemos la fecha local
    const now = new Date();
    return now.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="refresh-outline" size={50} color="#0088ff" />
        <Text style={styles.loadingText}>Cargando datos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="warning-outline" size={50} color="#ff4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={obtenerDatos}>
          <Ionicons name="refresh-outline" size={20} color="#fff" />
          <Text style={styles.retryText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Monitor Climático</Text>
          <Text style={styles.subtitle}>
            Última actualización: {formatTimestamp()}
          </Text>
        </View>

        {/* Cards de temperatura y sensación térmica */}
        <View style={styles.cardsContainer}>
          <View style={[styles.card, styles.temperatureCard]}>
            <View style={styles.cardHeader}>
              <Ionicons 
                name={getWeatherIcon(datos?.temp)} 
                size={30} 
                color={getTemperatureColor(datos?.temp)} 
              />
              <Text style={styles.cardTitle}>Temperatura</Text>
            </View>
            <Text style={[styles.mainValue, { color: getTemperatureColor(datos?.temp) }]}>
              {datos?.temp !== undefined ? `${datos.temp}°C` : "N/A"}
            </Text>
            <Text style={styles.cardSubtitle}>
              Sensación térmica: {datos?.heatIndex ?? "N/A"}°C
            </Text>
            <Text style={styles.cardSubtitle}>
              Punto de rocío: {datos?.dewpt ?? "N/A"}°C
            </Text>
            <Text style={styles.cardSubtitle}>
              Enfriamiento por viento: {datos?.windChill ?? "N/A"}°C
            </Text>
          </View>

          {/* Viento */}
          <View style={[styles.card, styles.humidityCard]}>
            <View style={styles.cardHeader}>
              <Ionicons 
                name="leaf-outline" 
                size={30} 
                color="#10b981" 
              />
              <Text style={styles.cardTitle}>Viento</Text>
            </View>
            <Text style={[styles.mainValue, { color: '#10b981' }]}>
              {datos?.windSpeed !== undefined ? `${datos.windSpeed} km/h` : "N/A"}
            </Text>
            <Text style={styles.cardSubtitle}>
              Rafagas: {datos?.windGust ?? "N/A"} km/h
            </Text>
          </View>
        </View>

        {/* Presión y precipitación */}
        <View style={styles.cardsContainer}>
          <View style={[styles.card, styles.pressureCard]}>
            <View style={styles.cardHeader}>
              <Ionicons 
                name="speedometer-outline" 
                size={30} 
                color="#6366f1" 
              />
              <Text style={styles.cardTitle}>Presión</Text>
            </View>
            <Text style={[styles.mainValue, { color: '#6366f1' }]}>
              {datos?.preassure !== undefined ? `${datos.preassure} hPa` : "N/A"}
            </Text>
          </View>

          <View style={[styles.card, styles.precipitationCard]}>
            <View style={styles.cardHeader}>
              <Ionicons 
                name="rainy-outline" 
                size={30} 
                color="#06b6d4" 
              />
              <Text style={styles.cardTitle}>Precipitación</Text>
            </View>
            <Text style={[styles.mainValue, { color: '#06b6d4' }]}>
              {datos?.precipTotal !== undefined ? `${datos.precipTotal} mm` : "N/A"}
            </Text>
            <Text style={styles.cardSubtitle}>
              Tasa: {datos?.precipRate ?? "N/A"} mm/h
            </Text>
          </View>
        </View>

        {/* Información adicional */}
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color="#666" />
            <Text style={styles.infoText}>
              Actualización automática cada 30 segundos
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color="#666" />
            <Text style={styles.infoText}>
              Sensor ubicado en zona principal
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="checkmark-circle-outline" size={20} color="#00aa00" />
            <Text style={styles.infoText}>
              Sistema en línea y funcionando
            </Text>
          </View>
        </View>

        {/* Estado del sistema */}
        <View style={styles.statusContainer}>
          <Text style={styles.statusTitle}>Estado del Sistema</Text>
          <View style={styles.statusIndicator}>
            <View style={[styles.statusDot, { backgroundColor: datos ? '#00aa00' : '#ff4444' }]} />
            <Text style={styles.statusText}>
              {datos ? 'Conectado' : 'Desconectado'}
            </Text>
          </View>
        </View>

       {/* Datos técnicos */}
{datos && (
  <View style={styles.technicalContainer}>
    <Text style={styles.technicalTitle}>Datos Técnicos</Text>
    <View style={styles.technicalGrid}>
      {Object.entries(datos).map(([key, value]) => {
        // Formateamos la humedad con %
        let displayValue = value;
        if (key === "humidity") {
          displayValue = `${value}%`;
        }
        return (
          <View key={key} style={styles.technicalItem}>
            <Text style={styles.technicalKey}>
              {key === "humidity" ? "Humedad" : key}:
            </Text>
            <Text style={styles.technicalValue}>
              {displayValue}
            </Text>
          </View>
        );
      })}
    </View>
  </View>
)}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  cardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: (width - 48) / 2,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  temperatureCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#ff8800',
  },
  humidityCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  pressureCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#6366f1',
  },
  precipitationCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#06b6d4',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  mainValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  infoContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    flex: 1,
  },
  statusContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  technicalContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  technicalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  technicalGrid: {
    gap: 8,
  },
  technicalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  technicalKey: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
  },
  technicalValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#ff4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0088ff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
