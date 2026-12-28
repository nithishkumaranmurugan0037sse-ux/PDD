import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

/**
 * Resolve the GeneRisk web app URL automatically from Expo's LAN host.
 * When scanned via Expo Go over Wi-Fi, hostUri is "<laptop-ip>:8081",
 * so we point the WebView to "http://<laptop-ip>:5173".
 */
function resolveDefaultWebUrl() {
  const envUrl = process.env.EXPO_PUBLIC_WEB_URL?.trim();
  if (envUrl) return envUrl;

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    '';
  const host = hostUri.split(':')[0];

  if (host && !host.includes('exp.direct') && !host.includes('localhost')) {
    return `http://${host}:5173`;
  }

  // Android emulator loopback fallback
  return Platform.OS === 'android' ? 'http://10.0.2.2:5173' : 'http://localhost:5173';
}

function GeneRiskWebShell() {
  const initialUrl = useMemo(() => resolveDefaultWebUrl(), []);
  const [targetUrl, setTargetUrl] = useState(initialUrl);
  const [draftUrl, setDraftUrl] = useState(initialUrl);
  const [canGoBack, setCanGoBack] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const webViewRef = useRef(null);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  const handleRetry = useCallback(() => {
    const cleaned = draftUrl.trim() || initialUrl;
    setLoadError(null);
    setIsLoading(true);
    if (cleaned !== targetUrl) {
      setTargetUrl(cleaned);
    } else {
      webViewRef.current?.reload();
    }
  }, [draftUrl, initialUrl, targetUrl]);

  const handleShouldStartLoad = useCallback((request) => {
    const { url } = request;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('about:')) {
      return true;
    }
    Linking.openURL(url).catch(() => {});
    return false;
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" backgroundColor="#ffffff" />

      {loadError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.badge}>GeneRisk Mobile</Text>
          <Text style={styles.errorTitle}>Unable to Reach Local Server</Text>
          <Text style={styles.errorDetail}>{loadError}</Text>

          <View style={styles.checklist}>
            <Text style={styles.checkItem}>1. Backend (Terminal 1): cd backend → python -m uvicorn app.main:app --reload --port 8000</Text>
            <Text style={styles.checkItem}>2. Web App (Terminal 2): cd web → npm run dev</Text>
            <Text style={styles.checkItem}>3. Connect phone &amp; laptop to the same Wi-Fi (allow port 5173 in Firewall)</Text>
          </View>

          <Text style={styles.inputLabel}>Server URL</Text>
          <TextInput
            style={styles.input}
            value={draftUrl}
            onChangeText={setDraftUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="http://192.168.x.x:5173"
          />

          <TouchableOpacity style={styles.retryButton} onPress={handleRetry} activeOpacity={0.85}>
            <Text style={styles.retryButtonText}>Connect / Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.webviewWrapper}>
          <WebView
            ref={webViewRef}
            source={{ uri: targetUrl }}
            style={styles.webview}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            allowFileAccess
            allowsBackForwardNavigationGestures
            pullToRefreshEnabled
            mixedContentMode="compatibility"
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
            onNavigationStateChange={(navState) => setCanGoBack(navState.canGoBack)}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={() => setIsLoading(false)}
            onError={(syntheticEvent) => {
              const { description } = syntheticEvent.nativeEvent;
              setIsLoading(false);
              setLoadError(description || `Failed to load ${targetUrl}`);
            }}
          />

          {isLoading && (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <ActivityIndicator size="large" color="#0d9488" />
              <Text style={styles.loadingText}>Loading GeneRisk...</Text>
              <Text style={styles.loadingSubtext}>{targetUrl}</Text>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <GeneRiskWebShell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  webviewWrapper: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 14,
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  loadingSubtext: {
    marginTop: 6,
    fontSize: 12,
    color: '#64748b',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f8fafc',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    fontWeight: '700',
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  errorDetail: {
    fontSize: 13,
    color: '#dc2626',
    marginBottom: 16,
  },
  checklist: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 18,
    gap: 8,
  },
  checkItem: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a',
    marginBottom: 14,
  },
  retryButton: {
    backgroundColor: '#0d9488',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
