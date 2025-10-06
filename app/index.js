// app/index.js
import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  Dimensions,
  Animated,
  ScrollView,
  StatusBar
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { db, ref, get } from "../firebaseConfig";

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const [prediccionLluvia, setPrediccionLluvia] = useState('Cargando predicción...');
  const [saludo, setSaludo] = useState('');
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  const obtenerSaludo = () => {
    const hora = new Date().getHours();
    if (hora < 12) return '🌅 Buenos días';
    if (hora < 18) return '☀️ Buenas tardes';
    return '🌙 Buenas noches';
  };

  const obtenerPrediccion = async () => {
    try {
      const snapshot = await get(ref(db, "/registro1"));
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        const humedad = data.humidity || 0;
        const precipActual = data.precipRate || 0;
        const presion = data.preassure || 1013;
        const temp = data.temp || 20;

        let prediccion = '';
        if (precipActual > 0) {
          prediccion = '🌧️ Está lloviendo ahora mismo';
        } else if (humedad >= 80 && presion < 1005) {
          prediccion = '⛈️ Probablemente lloverá más tarde';
        } else if (humedad >= 70 && temp > 25) {
          prediccion = '🌦️ Posible lluvia vespertina';
        } else if (temp > 30) {
          prediccion = '☀️ Día soleado y caluroso';
        } else if (temp < 15) {
          prediccion = '❄️ Día fresco y agradable';
        } else {
          prediccion = '🌤️ Día perfecto para salir';
        }
        setPrediccionLluvia(prediccion);
      } else {
        setPrediccionLluvia('📡 Sin datos de predicción');
      }
    } catch (error) {
      console.error('Error obteniendo predicción:', error);
      setPrediccionLluvia('⚠️ Error al obtener predicción');
    }
  };

  useEffect(() => {
    setSaludo(obtenerSaludo());
    obtenerPrediccion();
    
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#1e40af" />
      <View style={styles.container}>
        <ScrollView 
          style={styles.scrollView} 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.headerSection, 
              { 
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Logo y título */}
            <View style={styles.logoContainer}>
              <View style={styles.logoCircle}>
                <Ionicons name="partly-sunny" size={40} color="white" />
              </View>
              <Text style={styles.appTitle}>Weatheria</Text>
              <Text style={styles.appSubtitle}>Tu estación meteorológica personal</Text>
            </View>

            {/* Saludo */}
            <View style={styles.greetingCard}>
              <Text style={styles.greetingText}>{saludo}</Text>
              <Text style={styles.greetingSubtext}>
                {new Date().toLocaleDateString('es-ES', { 
                  weekday: 'long', 
                  day: 'numeric', 
                  month: 'long' 
                })}
              </Text>
            </View>

            {/* Predicción */}
            <View style={styles.predictionCard}>
              <View style={styles.predictionHeader}>
                <Ionicons name="today" size={20} color="#3b82f6" />
                <Text style={styles.predictionTitle}>Predicción de hoy</Text>
              </View>
              <Text style={styles.predictionText}>{prediccionLluvia}</Text>
            </View>
          </Animated.View>

          {/* Único botón */}
          <Animated.View 
            style={[
              styles.menuSection,
              { 
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <TouchableOpacity 
              style={styles.menuButton}
              onPress={() => router.push('/dashboard')}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: '#3b82f6' }]}>
                <Ionicons name="analytics" size={28} color="white" />
              </View>
              <View style={styles.buttonTextContainer}>
                <Text style={styles.buttonTitle}>Dashboard General</Text>
                <Text style={styles.buttonSubtitle}>Ver todos los datos climáticos</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="#94a3b8" />
            </TouchableOpacity>
          </Animated.View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              📍 Datos en tiempo real desde IPINAL37
            </Text>
            <Text style={styles.footerSubtext}>
              Actualización automática cada 30 minutos
            </Text>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e40af',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  headerSection: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  appTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  appSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  greetingCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  greetingText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  greetingSubtext: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'capitalize',
  },
  predictionCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 20,
  },
  predictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  predictionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginLeft: 8,
  },
  predictionText: {
    fontSize: 18,
    color: 'white',
    fontWeight: '500',
    textAlign: 'center',
  },
  menuSection: {
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 30,
    paddingHorizontal: 20,
    minHeight: height * 0.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButton: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 28,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    width: '100%',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  buttonTextContainer: {
    flex: 1,
  },
  buttonTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  buttonSubtitle: {
    fontSize: 15,
    color: '#64748b',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
  },
});
