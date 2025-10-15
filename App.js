import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TouchableHighlight, TextInput } from 'react-native';
import { useRef, useState, useEffect } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Audio, Video, ResizeMode } from "expo-av";
import Slider from '@react-native-community/slider';

// 🎬 Videos
import video1 from "./assets/video/video1.mp4";
import video2 from "./assets/video/video2.mp4";
import video3 from "./assets/video/video3.mp4";
import video4 from "./assets/video/video4.mp4";
import video5 from "./assets/video/video5.mp4";

// 🐶 Imágenes
import perro1 from "./assets/img/perro1.jpg";
import perro2 from "./assets/img/perro2.jpg";
import perro3 from "./assets/img/perro3.jpg";
import perro4 from "./assets/img/perro4.jpg";
import perro5 from "./assets/img/perro5.jpg";

// 🎵 Audios
import ladrido1 from "./assets/music/ladrido1.mp3";
import ladrido2 from "./assets/music/ladrido2.mp3";
import ladrido3 from "./assets/music/ladrido3.mp3";
import ladrido4 from "./assets/music/ladrido4.mp3";
import ladrido5 from "./assets/music/ladrido5.mp3";

export default function App() {
  const [imagenes, setImagenes] = useState([perro1, perro2, perro3, perro4, perro5]);
  const [videos, setVideos] = useState([video1, video2, video3, video4, video5]);
  const [canciones, setCanciones] = useState([ladrido1, ladrido2, ladrido3, ladrido4, ladrido5]);
  const [titulos, setTitulos] = useState([
    'Ladrido 1', 'Ladrido 2', 'Ladrido 3', 'Ladrido 4', 'Ladrido 5'
  ]);
  const [colores, setColores] = useState([styles.c1, styles.c2, styles.c3, styles.c4, styles.c5]);

  const [contador, setContador] = useState(0);
  const [pausa, setPausa] = useState(false);
  const [sound, setSound] = useState(null);
  const [duracion, setDuracion] = useState(0);
  const [posicion, setPosicion] = useState(0);
  const [videoStatus, setVideoStatus] = useState({});
  const refVideo = useRef(null);
  const [imgVid, setImgVid] = useState(true);
  const [repetir, setRepetir] = useState(false);
  const repetirRef = useRef(repetir);
  const [aleatorio, setAleatorio] = useState(false);
  const aleatorioRef = useRef(aleatorio);

  // Formulario para añadir nuevos archivos
  const [tituloForm, setTituloForm] = useState("");
  const [fondoForm, setFondoForm] = useState("");
  const [imagenForm, setImagenForm] = useState(null);
  const [cancionForm, setCancionForm] = useState(null);
  const [vistaForm, setVistaForm] = useState(false);

  useEffect(() => { repetirRef.current = repetir; }, [repetir]);
  useEffect(() => { aleatorioRef.current = aleatorio; }, [aleatorio]);

  const modoAleatorio = () => {
    let numero;
    do {
      numero = Math.floor(Math.random() * canciones.length);
    } while (numero === contador);
    setContador(numero);
  };

  const cargarAudio = async () => {
    try {
      if (sound) await sound.unloadAsync();

      const { sound: newSound } = await Audio.Sound.createAsync(
        canciones[contador],
        { shouldPlay: false }
      );

      setSound(newSound);

      newSound.setOnPlaybackStatusUpdate(async (status) => {
        if (status.isLoaded) {
          setDuracion(status.durationMillis);
          setPosicion(status.positionMillis);

          if (status.didJustFinish) {
            if (repetirRef.current) {
              cargarAudio();
            } else {
              if (aleatorioRef.current) {
                modoAleatorio();
              } else {
                siguiente();
              }
            }
          }
        }
      });

      const status = await newSound.getStatusAsync();
      if (status.isLoaded) {
        await newSound.playAsync();
        setPausa(true);
        if (refVideo.current) {
          await refVideo.current.setPositionAsync(0);
          await refVideo.current.playAsync();
        }
      }
    } catch (error) {
      console.error("Error al cargar audio:", error);
    }
  };

  const pausaPlay = async () => {
    if (!sound) {
      cargarAudio();
    } else {
      if (pausa) {
        await sound.pauseAsync();
        setPausa(false);
        if (refVideo.current) await refVideo.current.pauseAsync();
      } else {
        await sound.playAsync();
        setPausa(true);
        if (refVideo.current) await refVideo.current.playAsync();
      }
    }
  };

  const atras = () => setContador(contador === 0 ? canciones.length - 1 : contador - 1);
  const siguiente = () => {
    if (aleatorioRef.current) modoAleatorio();
    else setContador(contador === canciones.length - 1 ? 0 : contador + 1);
  };

  useEffect(() => { cargarAudio(); }, [contador]);

  const obtenerPosicion = async (nuevaPos) => {
    if (sound) await sound.setPositionAsync(nuevaPos);
    if (refVideo.current) await refVideo.current.setPositionAsync(nuevaPos);
  };

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  const seleccionarAudio = async () => {
    const resultado = await DocumentPicker.getDocumentAsync({ type: 'audio/*' });
    if (resultado.assets && resultado.assets.length > 0) setCancionForm({ uri: resultado.assets[0].uri });
  };

  const seleccionarImagen = async () => {
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!resultado.canceled && resultado.assets.length > 0) setImagenForm({ uri: resultado.assets[0].uri });
  };

  const agregarCancion = () => {
    if (!cancionForm || !imagenForm || !tituloForm || !fondoForm) {
      alert("Por favor completa todos los campos.");
      return;
    }

    setCanciones([...canciones, cancionForm]);
    setImagenes([...imagenes, imagenForm]);
    setTitulos([...titulos, tituloForm]);
    setColores([...colores, { backgroundColor: fondoForm }]);
    setVideos([...videos, null]);

    setCancionForm(null);
    setImagenForm(null);
    setTituloForm("");
    setFondoForm("");
    setVistaForm(false);

    alert("✅ Canción agregada con éxito!");
  };

  return (
    <View style={[styles.container, colores[contador]]}>
      <StatusBar style="auto" />

      <View style={styles.albumContainer}>
        <TouchableHighlight onPress={() => setImgVid(!imgVid)}>
          <View style={{ width: 270, height: 270 }}>
            <Video
              ref={refVideo}
              style={[styles.album, { display: imgVid ? 'flex' : 'none' }]}
              source={videos[contador]}
              resizeMode={ResizeMode.COVER}
              isLooping
              shouldPlay={false}
              isMuted={true}
              onPlaybackStatusUpdate={(evento) => setVideoStatus(evento)}
            />
            {!imgVid && (
              <Image
                source={imagenes[contador]}
                style={{
                  width: 270,
                  height: 270,
                  borderRadius: 20,
                  position: 'absolute',
                  top: 0,
                  left: 0,
                }}
                resizeMode="contain"
              />
            )}
          </View>
        </TouchableHighlight>
      </View>

      <Text style={styles.titulo}>{titulos[contador]}</Text>

      <Slider
        style={{ width: "100%", height: 40 }}
        minimumValue={0}
        maximumValue={duracion}
        value={posicion}
        minimumTrackTintColor="#ffffff"
        maximumTrackTintColor="#000000"
        thumbTintColor="#ffffff"
        onSlidingComplete={obtenerPosicion}
      />

      <Text style={{ color: "#000", marginTop: 10 }}>
        {formatTime(posicion / 1000)} / {formatTime(duracion / 1000)}
      </Text>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20, padding: 20 }}>
        <TouchableHighlight style={styles.boton} onPress={() => setRepetir(!repetir)} underlayColor="#eef0f4b0">
          {repetir
            ? <MaterialIcons name="repeat-one-on" size={25} color="#fff" />
            : <MaterialIcons name="repeat" size={25} color="#fff" />}
        </TouchableHighlight>

        <TouchableHighlight style={styles.boton} onPress={() => atras()} underlayColor="#eef0f4b0">
          <MaterialIcons name="skip-previous" size={40} color="#fff" />
        </TouchableHighlight>

        <TouchableHighlight style={styles.botonPausa} onPress={() => pausaPlay()} underlayColor="#eef0f4b0">
          {pausa
            ? <MaterialIcons name="pause" size={40} color="#000" />
            : <MaterialIcons name="play-arrow" size={40} color="#000" />}
        </TouchableHighlight>

        <TouchableHighlight style={styles.boton} onPress={() => siguiente()} underlayColor="#eef0f4b0">
          <MaterialIcons name="skip-next" size={40} color="#fff" />
        </TouchableHighlight>

        <TouchableHighlight style={styles.boton} onPress={() => setAleatorio(!aleatorio)} underlayColor="#eef0f4b0">
          {aleatorio
            ? <MaterialIcons name="shuffle-on" size={25} color="#fff" />
            : <MaterialIcons name="shuffle" size={25} color="#fff" />}
        </TouchableHighlight>
      </View>

      <TouchableHighlight onPress={() => setVistaForm(!vistaForm)}>
        <Text style={{ color: "#000", textDecorationLine: "underline" }}>Añadir canción</Text>
      </TouchableHighlight>

      {vistaForm && (
        <View style={{ padding: 20, width: "90%" }}>
          <TouchableHighlight onPress={seleccionarAudio} style={styles.botonArchivo} underlayColor="#ccc">
            <Text>{cancionForm ? "✅ Audio seleccionado" : "🎵 Seleccionar audio local"}</Text>
          </TouchableHighlight>

          <TouchableHighlight onPress={seleccionarImagen} style={styles.botonArchivo} underlayColor="#ccc">
            <Text>{imagenForm ? "✅ Imagen seleccionada" : "🖼️ Seleccionar imagen"}</Text>
          </TouchableHighlight>

          <TextInput
            placeholder="Título de la canción"
            value={tituloForm}
            onChangeText={setTituloForm}
            style={styles.input}
          />
          <TextInput
            placeholder="Color de fondo (ej: #ff0000 o 'blue')"
            value={fondoForm}
            onChangeText={setFondoForm}
            style={styles.input}
          />

          <TouchableHighlight
            onPress={agregarCancion}
            style={{ backgroundColor: "#333", padding: 10, borderRadius: 10, marginTop: 10 }}
            underlayColor="#555"
          >
            <Text style={{ color: "#fff", textAlign: "center" }}>Agregar canción</Text>
          </TouchableHighlight>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  titulo: { color: "#161515", fontSize: 16, padding: 5, textAlign: "center" },
  boton: { width: 50, height: 40, borderRadius: 40, justifyContent: "center", alignItems: "center" },
  botonPausa: { width: 50, height: 40, borderRadius: 50, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
  c1: { backgroundColor: '#345ed2' },
  c2: { backgroundColor: '#d33d1f' },
  c3: { backgroundColor: '#d0bc0b' },
  c4: { backgroundColor: '#4b2b78' },
  c5: { backgroundColor: '#c3c3bf' },
  albumContainer: { width: 260, height: 260, borderRadius: 24, overflow: 'hidden', borderWidth: 2, borderColor: '#fff' },
  album: { width: '100%', height: '100%' },
  input: { backgroundColor: "#fff", marginBottom: 10, padding: 8, borderRadius: 5 },
  botonArchivo: { backgroundColor: "#eee", padding: 10, borderRadius: 5, alignItems: "center", marginBottom: 10 },
});
