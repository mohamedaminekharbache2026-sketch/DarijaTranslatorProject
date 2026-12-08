
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';

import { translateText } from '../services/translatorApi';

export default function HomeScreen() {
  const [text, setText] = useState('');
  const [translation, setTranslation] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTranslate = async () => {
    if (!text.trim()) {
      Alert.alert('Attention', 'Please enter some text');
      return;
    }

    try {
      setLoading(true);
      setTranslation('');

      const result = await translateText(text);

      setTranslation(result);
    } catch (error) {
      console.error(error);
      Alert.alert(
          'Translation Error',
          'Cannot connect to WildFly. Check your server.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(translation);
    Alert.alert('Success', 'Translation copied!');
  };

  return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>

          <Text style={styles.title}>
            Darija Translator 🇲🇦
          </Text>

          <Text style={styles.subtitle}>
            English to Moroccan Arabic
          </Text>

          <Text style={styles.label}>
            Enter English Text
          </Text>

          <TextInput
              style={styles.input}
              placeholder="Write your English text here..."
              multiline
              value={text}
              onChangeText={setText}
          />

          <TouchableOpacity
              style={styles.button}
              onPress={handleTranslate}
              disabled={loading}
          >
            {loading ? (
                <ActivityIndicator color="#FFFFFF" />
            ) : (
                <Text style={styles.buttonText}>
                  Translate
                </Text>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>
            Darija Translation
          </Text>

          <View style={styles.result}>
            <Text style={styles.translation}>
              {translation || 'Your translation will appear here...'}
            </Text>
          </View>

          <TouchableOpacity
              style={[
                styles.copyButton,
                !translation && styles.disabledButton,
              ]}
              onPress={handleCopy}
              disabled={!translation}
          >
            <Text style={styles.buttonText}>
              Copy Translation
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
              style={styles.clearButton}
              onPress={() => {
                setText('');
                setTranslation('');
              }}
          >
            <Text style={styles.clearText}>
              Clear
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },

  content: {
    padding: 22,
    paddingTop: 35,
    paddingBottom: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1D3557',
  },

  subtitle: {
    textAlign: 'center',
    color: '#777',
    marginTop: 8,
    marginBottom: 40,
  },

  label: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    height: 130,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#DDD',
    fontSize: 16,
  },

  button: {
    backgroundColor: '#2563EB',
    padding: 17,
    borderRadius: 12,
    marginVertical: 25,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  result: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    minHeight: 130,
    borderWidth: 1,
    borderColor: '#DDD',
  },

  translation: {
    fontSize: 21,
    textAlign: 'right',
    color: '#222',
  },

  copyButton: {
    backgroundColor: '#16A34A',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },

  disabledButton: {
    opacity: 0.5,
  },

  clearButton: {
    alignItems: 'center',
    marginTop: 22,
  },

  clearText: {
    color: '#DC2626',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
