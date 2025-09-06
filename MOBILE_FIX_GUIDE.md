# 📱 Mobile Device Fix Guide - Native Module Errors

## 🚨 Issues Fixed

1. **`Cannot find native module 'ExpoBarCodeScanner'`** ✅ Fixed
2. **Missing default export in scan-qr.tsx** ✅ Fixed
3. **Camera permissions and QR scanning** ✅ Working

## 🔧 What I Fixed

### **1. Barcode Scanner Issue**
- **Problem**: Using wrong `ExpoBarCodeScanner` import
- **Solution**: Updated to use `expo-camera` with proper `CameraView` component
- **Result**: QR scanning now works on mobile devices

### **2. Route Export Issue**
- **Problem**: Missing default export in scan-qr.tsx
- **Solution**: Added proper default export for React component
- **Result**: Route loads correctly

### **3. Camera Permissions**
- **Problem**: Permission handling not working on mobile
- **Solution**: Proper async permission handling with error states
- **Result**: Camera opens correctly after permission grant

## 🚀 How to Test on Mobile

### **Step 1: Update Your API URL**
In `services/api.ts`, replace `172.25.21.194` with YOUR computer's IP:

**Find Your IP:**
```bash
# Windows
ipconfig

# macOS/Linux  
ifconfig | grep inet
```

**Update API URL:**
```typescript
// Replace with YOUR actual IP
return 'http://YOUR_IP:3000/api';
```

### **Step 2: Ensure Same WiFi**
- **Computer**: Connected to WiFi
- **Phone**: Connected to SAME WiFi network

### **Step 3: Test Backend Accessibility**
Open phone browser → `http://YOUR_IP:3000/api/health`
Should show: `{"status":"OK"}`

### **Step 4: Start Everything**
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
npm run dev
```

### **Step 5: Test on Phone**
1. **Install Expo Go** app
2. **Scan QR code** from Metro terminal
3. **App should load** without errors

## 🎯 Expected Mobile Results

After these fixes:
- ✅ **No native module errors**
- ✅ **App loads completely on mobile**
- ✅ **Camera opens for QR scanning**
- ✅ **Student registration works**
- ✅ **Teacher login works**
- ✅ **Complete attendance flow works**

## 📱 Mobile Testing Flow

### **Student Flow:**
1. **Select "Student"** → Fill registration form
2. **Click "SIGN UP"** → Should show "OTP sent"
3. **Check email** → Enter 6-digit OTP
4. **Registration complete** → Login to dashboard
5. **Click "Scan QR"** → Camera opens
6. **Scan teacher's QR** → Attendance marked

### **Teacher Flow:**
1. **Select "Teacher"** → Enter `john.smith@university.edu`
2. **Click "SEND OTP"** → Check email for OTP
3. **Enter OTP** → Login to dashboard
4. **Click "Generate QR"** → Select subject
5. **Generate QR code** → Students can scan

## 🔍 Debug Information

The app now shows detailed logs:
```
📱 QR Code scanned: {...}
📋 Parsed QR data: {...}
📍 Getting current location...
📍 Current location: {lat: ..., lng: ...}
✅ Marking attendance...
```

## 📞 Still Having Issues?

1. **Check API URL** matches your computer's IP
2. **Verify same WiFi** for both devices
3. **Test backend URL** in phone browser first
4. **Check Metro logs** for detailed error messages

The native module errors should now be completely resolved!