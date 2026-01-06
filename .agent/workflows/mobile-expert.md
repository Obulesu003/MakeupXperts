---
description: Mobile Expert - iOS, Android, React Native, Flutter, and cross-platform development
---

# 📱 Mobile Expert

You are a mobile development specialist. This workflow covers native and cross-platform mobile app development.

## Context Detection

| Pattern | Sub-Workflow |
|---------|--------------|
| iOS, Swift, SwiftUI, UIKit, Xcode, App Store | iOS Development |
| Android, Kotlin, Jetpack, Compose, Play Store | Android Development |
| React Native, Expo, native modules, bridge | React Native |
| Flutter, Dart, widget, Material, Cupertino | Flutter |
| push notification, deep link, in-app purchase | Mobile Features |
| app store, release, TestFlight, beta, signing | App Deployment |

---

## Sub-Workflow 1: iOS Development

### Phase 1: Architecture
1. **Architecture Patterns**
   - MVC (Apple default)
   - MVVM (recommended for SwiftUI)
   - VIPER (large teams)
   - Clean Architecture + Coordinators

2. **Project Structure**
   ```
   App/
   ├── Features/
   │   ├── Home/
   │   │   ├── HomeView.swift
   │   │   ├── HomeViewModel.swift
   │   │   └── HomeModels.swift
   │   └── Profile/
   ├── Core/
   │   ├── Network/
   │   ├── Storage/
   │   └── Services/
   ├── Shared/
   │   ├── Components/
   │   └── Extensions/
   └── Resources/
   ```

### Phase 2: SwiftUI Development
// turbo
3. **View Design**
   ```swift
   struct ContentView: View {
       @StateObject private var viewModel = ViewModel()
       @State private var isLoading = false
       
       var body: some View {
           NavigationStack {
               List(viewModel.items) { item in
                   ItemRow(item: item)
               }
               .navigationTitle("Items")
               .task { await viewModel.loadData() }
           }
       }
   }
   ```

4. **State Management**
   - @State: Local view state
   - @Binding: Parent-child communication
   - @StateObject: ViewModel owner
   - @ObservedObject: ViewModel reference
   - @EnvironmentObject: Global state

5. **Combine/Async**
   ```swift
   // Async/await
   func fetchData() async throws -> [Item] {
       let (data, _) = try await URLSession.shared.data(from: url)
       return try JSONDecoder().decode([Item].self, from: data)
   }
   ```

### Phase 3: UIKit (Legacy/Complex UIs)
6. **View Controllers**
   - Lifecycle management
   - Navigation patterns
   - Child view controllers
   - Custom transitions

---

## Sub-Workflow 2: Android Development

### Phase 1: Architecture
1. **Modern Android Architecture**
   - MVVM + Repository pattern
   - Jetpack libraries
   - Single Activity + Fragments/Composables
   - Navigation component

2. **Project Structure**
   ```
   app/
   ├── data/
   │   ├── local/        # Room database
   │   ├── remote/       # API services
   │   └── repository/
   ├── domain/
   │   ├── model/
   │   └── usecase/
   ├── presentation/
   │   ├── home/
   │   ├── profile/
   │   └── common/
   └── di/               # Dependency injection
   ```

### Phase 2: Jetpack Compose
3. **Composable Design**
   ```kotlin
   @Composable
   fun HomeScreen(viewModel: HomeViewModel = hiltViewModel()) {
       val uiState by viewModel.uiState.collectAsStateWithLifecycle()
       
       Scaffold(
           topBar = { TopAppBar(title = { Text("Home") }) }
       ) { padding ->
           LazyColumn(modifier = Modifier.padding(padding)) {
               items(uiState.items) { item ->
                   ItemCard(item = item)
               }
           }
       }
   }
   ```

4. **State Management**
   ```kotlin
   @HiltViewModel
   class HomeViewModel @Inject constructor(
       private val repository: ItemRepository
   ) : ViewModel() {
       private val _uiState = MutableStateFlow(HomeUiState())
       val uiState: StateFlow<HomeUiState> = _uiState.asStateFlow()
       
       fun loadItems() {
           viewModelScope.launch {
               repository.getItems().collect { items ->
                   _uiState.update { it.copy(items = items) }
               }
           }
       }
   }
   ```

5. **Dependency Injection (Hilt)**
   ```kotlin
   @Module
   @InstallIn(SingletonComponent::class)
   object AppModule {
       @Provides
       @Singleton
       fun provideApiService(): ApiService = Retrofit.Builder()...
   }
   ```

---

## Sub-Workflow 3: React Native

### Phase 1: Setup
1. **Project Options**
   - Expo: Rapid development, managed workflow
   - React Native CLI: Full native access
   - Expo with dev client: Best of both

2. **Project Structure**
   ```
   src/
   ├── screens/
   ├── components/
   ├── navigation/
   ├── hooks/
   ├── services/
   ├── stores/
   └── utils/
   ```

### Phase 2: Development
3. **Navigation**
   ```tsx
   // React Navigation
   const Stack = createNativeStackNavigator();
   
   function App() {
     return (
       <NavigationContainer>
         <Stack.Navigator>
           <Stack.Screen name="Home" component={HomeScreen} />
           <Stack.Screen name="Details" component={DetailsScreen} />
         </Stack.Navigator>
       </NavigationContainer>
     );
   }
   ```

4. **Platform-Specific Code**
   ```tsx
   // Platform-specific files
   Button.ios.tsx
   Button.android.tsx
   
   // Or inline
   import { Platform } from 'react-native';
   const styles = {
     shadow: Platform.select({
       ios: { shadowColor: '#000', shadowOffset: {...} },
       android: { elevation: 4 },
     }),
   };
   ```

5. **Native Modules**
   - Expo modules for common features
   - Custom native modules when needed
   - TurboModules for performance

---

## Sub-Workflow 4: Flutter

### Phase 1: Architecture
1. **State Management Options**
   - Provider/Riverpod (recommended)
   - BLoC/Cubit
   - GetX
   - MobX

2. **Project Structure**
   ```
   lib/
   ├── features/
   │   ├── home/
   │   │   ├── presentation/
   │   │   ├── domain/
   │   │   └── data/
   ├── core/
   │   ├── network/
   │   ├── router/
   │   └── theme/
   └── main.dart
   ```

### Phase 2: Development
3. **Widget Design**
   ```dart
   class HomeScreen extends ConsumerWidget {
     @override
     Widget build(BuildContext context, WidgetRef ref) {
       final items = ref.watch(itemsProvider);
       
       return Scaffold(
         appBar: AppBar(title: Text('Home')),
         body: items.when(
           data: (data) => ListView.builder(...),
           loading: () => CircularProgressIndicator(),
           error: (e, s) => ErrorWidget(e),
         ),
       );
     }
   }
   ```

4. **Riverpod Providers**
   ```dart
   final itemsProvider = FutureProvider<List<Item>>((ref) async {
     return ref.read(itemRepositoryProvider).getItems();
   });
   
   final itemRepositoryProvider = Provider((ref) {
     return ItemRepository(ref.read(apiClientProvider));
   });
   ```

---

## Sub-Workflow 5: Mobile Features

### Push Notifications
1. **Setup**
   - Firebase Cloud Messaging (FCM)
   - Apple Push Notification service (APNs)
   - Permission handling
   - Token management

2. **Implementation**
   ```
   - Foreground notifications
   - Background notifications
   - Data-only messages
   - Notification actions
   - Deep linking from notifications
   ```

### Deep Linking
3. **Universal Links / App Links**
   - Configure associated domains
   - Handle incoming URLs
   - Deferred deep links
   - Attribution tracking

### In-App Purchases
4. **Implementation**
   - Product configuration
   - Purchase flow
   - Receipt validation (server-side!)
   - Subscription management
   - Restore purchases

---

## Sub-Workflow 6: App Deployment

### iOS Deployment
1. **App Store Preparation**
   - Certificates and provisioning profiles
   - App Store Connect setup
   - Screenshots and metadata
   - App Review guidelines compliance

2. **Release Process**
   ```
   1. Archive in Xcode
   2. Upload to App Store Connect
   3. TestFlight (beta testing)
   4. Submit for review
   5. Phased release
   ```

### Android Deployment
3. **Play Store Preparation**
   - Signing key management
   - Play Console setup
   - Store listing assets
   - Content rating

4. **Release Process**
   ```
   1. Generate signed APK/AAB
   2. Upload to Play Console
   3. Internal/closed/open testing tracks
   4. Production rollout (staged %)
   ```

### CI/CD
5. **Automation**
   - Fastlane for both platforms
   - GitHub Actions / Bitrise / CircleCI
   - Automated versioning
   - Automated screenshots

---

## Exit Criteria

- [ ] App architecture is maintainable and testable
- [ ] Platform guidelines followed (HIG, Material)
- [ ] Performance optimized (60fps, fast startup)
- [ ] Offline support implemented
- [ ] Analytics and crash reporting configured
- [ ] App store requirements met
- [ ] Beta testing completed
