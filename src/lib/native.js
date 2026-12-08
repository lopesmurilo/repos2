import { Capacitor } from '@capacitor/core'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Geolocation } from '@capacitor/geolocation'
import { LocalNotifications } from '@capacitor/local-notifications'

export function isNativeApp() {
  return Capacitor.isNativePlatform()
}

export async function capturePhoto() {
  const photo = await Camera.getPhoto({
    quality: 70,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Prompt,
    promptLabelHeader: 'Evidência da Ocorrência',
    promptLabelPhoto: 'Escolher da Galeria',
    promptLabelPicture: 'Tirar Foto com Câmera',
  })

  return photo.dataUrl || null
}

export async function getCurrentLocation() {
  if (isNativeApp()) {
    const permissions = await Geolocation.requestPermissions()
    if (permissions.location === 'denied') {
      throw new Error('Permissão de localização negada no dispositivo.')
    }
  }

  try {
    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000,
    })

    return {
      latitude: Number(position.coords.latitude.toFixed(6)),
      longitude: Number(position.coords.longitude.toFixed(6)),
      accuracy: Math.round(position.coords.accuracy || 0),
    }
  } catch (err) {
    if (!navigator.geolocation) {
      throw err
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: Number(pos.coords.latitude.toFixed(6)),
            longitude: Number(pos.coords.longitude.toFixed(6)),
            accuracy: Math.round(pos.coords.accuracy || 0),
          }),
        (geoErr) => reject(new Error(geoErr.message || 'Falha ao obter GPS.')),
        { enableHighAccuracy: true, timeout: 10000 },
      )
    })
  }
}

export async function triggerLocalNotification(title, body) {
  if (isNativeApp()) {
    const perm = await LocalNotifications.requestPermissions()
    if (perm.display === 'granted') {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Date.now() % 100000),
            title,
            body,
            schedule: { at: new Date(Date.now() + 500) },
          },
        ],
      })
      return { channel: 'capacitor-native' }
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'default') {
      await Notification.requestPermission()
    }
    if (Notification.permission === 'granted') {
      new Notification(title, { body })
      return { channel: 'web-notification' }
    }
  }

  return { channel: 'in-app-toast' }
}
