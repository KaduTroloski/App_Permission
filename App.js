import { Button, StyleSheet, Text, View, FlatList } from 'react-native';
import { useEffect, useState } from 'react';

import * as Location from 'expo-location';
import * as SQLite from 'expo-sqlite';

export default function App() {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [Alllocations, setAlllocations] = useState(null);

  const SQL_CREATE_ENTRIES = `
      CREATE TABLE IF NOT EXISTS localizacoes (
          id INTEGER PRIMARY KEY autoincrement,
          longitude varchar(40) NOT NULL,
          altitude varchar(40) NOT NULL,
          latidude varchar(40) NOT NULL
          )`;

const DATABASE_NAME = "localiza.sqlite";

let _db = null;

function openDB() {
  if (!_db) {
    _db = SQLite.openDatabaseSync(DATABASE_NAME);

    _db.withTransactionSync(() => {
      _db.execSync(SQL_CREATE_ENTRIES);
    });
  }

  return _db;
}

const db = openDB();

useEffect(() => {
  const rows = db.getAllSync('SELECT * FROM localizacoes')
  setAlllocations(rows)
}, [])
    
    async function getCurrentLocation() {
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Acesso negado');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      await db.runAsync('INSERT INTO localizacoes(longitude, altitude, latidude) VALUES(?,?,?)', location.coords.longitude, location.coords.altitude, location.coords.latitude)

      const rows = db.getAllSync('SELECT * FROM localizacoes')
      setAlllocations(rows)
    }

  return (
    <View style={styles.Button}>
      <Text>Ver localização atual</Text>
      <Button title='Click' onPress={() => getCurrentLocation()}/>
       <FlatList
          data={Alllocations}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
          <View style={styles.container}>
            <Text>Localização numero: {item.id}</Text>
            <Text>Longetude: {item.longitude}</Text>
            <Text>Altitude: {item.altitude}</Text>
            <Text>latidude: {item.latidude}</Text>
          </View>
      )}
    />
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 10
  },

  Button: {
    flex: 1,
    alignSelf: 'center'
  }
});
