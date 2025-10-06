import { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from "react-native";

export default function PrediccionScreen() {
  const [datos, setDatos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000") // Cambia si es producción
      .then(res => res.json())
      .then(data => {
        setDatos(data);
        setCargando(false);
      })
      .catch(err => {
        console.error("Error al obtener datos:", err);
        setCargando(false);
      });
  }, []);

  if (cargando) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Predicción de Lluvia</Text>

      <View style={styles.tablaEncabezado}>
        <Text style={styles.columnaEncabezado}>Fecha</Text>
        <Text style={styles.columnaEncabezado}>Prob. Lluvia</Text>
      </View>

      <FlatList
        data={datos}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.fila}>
            <Text style={styles.columna}>{item.fecha || "N/A"}</Text>
            <Text style={styles.columna}>{item.prob_lluvia ? item.prob_lluvia + "%" : "N/A"}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 48,
    backgroundColor: "#fff",
    flex: 1,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  tablaEncabezado: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingBottom: 8,
    marginBottom: 8,
  },
  columnaEncabezado: {
    flex: 1,
    fontWeight: "bold",
    textAlign: "center",
  },
  fila: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  columna: {
    flex: 1,
    textAlign: "center",
  },
});
