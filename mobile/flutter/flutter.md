# Guia Completo de Flutter

Este guia aborda, em nível avançado, o **Flutter** e o ecossistema Dart para desenvolvimento de aplicações nativas multiplataforma (iOS, Android, web, desktop), cobrindo arquitetura, widgets, gerenciamento de estado, navegação, integração, testes, performance, deploy e boas práticas.

---

## 1. Visão Geral do Flutter

* **Flutter** é um SDK open source do Google para UI multiplataforma, escrito em **Dart**.
* Compila nativamente para ARM e x86, e para web via JavaScript ou WebAssembly.
* **Motor de renderização** próprio (Impeller no iOS e no Android; Skia nas demais plataformas), permitindo interfaces declarativas e alta performance.

---

## 2. Fundamentos de Dart

### 2.1 Tipos e Null Safety

```dart
void main() {
  String name = 'Flutter';         // não nulo
  String? maybe;                   // pode ser nulo
  int count = 0;
  final double pi = 3.1415;        // imutável
}
```

### 2.2 Estruturas de Controle e Futures

```dart
Future<String> fetchData() async {
  await Future.delayed(Duration(seconds: 1));
  return 'data';
}

void example() async {
  try {
    var result = await fetchData();
  } catch (e) {
    print('Erro: $e');
  }
}
```

---

## 3. Arquitetura Flutter

### 3.1 Widgets

* **StatelessWidget**: UI imutável.
* **StatefulWidget**: UI com estado mutável.

```dart
class MyWidget extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Text('Olá, Flutter!');
  }
}
```

### 3.2 Árvore de Widgets

* Composição de widgets confere desempenho e reutilização.
* **Element Tree** e **Render Tree** internamente.

---

## 4. Gerenciamento de Estado

| Abordagem           | Descrição                                           | Quando usar                          |
| ------------------- | --------------------------------------------------- | ------------------------------------ |
| **setState**        | Estado local simples                                | Widgets pequenos                     |
| **InheritedWidget** | Pares de contexto descendente                       | Fluxo de dados legível               |
| **Provider**        | Abstração sobre InheritedWidget                     | App médio, fácil adoção              |
| **Riverpod**        | Provider reescrito, sem dependência de BuildContext | Escalável, testável                  |
| **Bloc / Cubit**    | Streams e eventos                                   | Arquitetura reativa, testes robustos |
| **GetX**            | Junta estado, rotas e injeção; foge dos padrões     | Com cautela em projeto longo         |

---

## 5. Navegação e Rotas

### 5.1 Navigator 1.0

```dart
Navigator.pushNamed(context, '/details', arguments: id);
```

### 5.2 Navigator 2.0 (Router API)

* Para navegação declarativa e URLs sincronizadas.

```dart
// Na prática, use o pacote go_router, mantido pelo time do Flutter
final router = GoRouter(
  routes: [
    GoRoute(path: '/', builder: (context, state) => const HomePage()),
    GoRoute(
      path: '/produtos/:id',
      builder: (context, state) => ProdutoPage(id: state.pathParameters['id']!),
    ),
  ],
);

// MaterialApp.router(routerConfig: router)
// context.go('/produtos/42');
```

---

## 6. Persistência e Banco de Dados

| Solução           | Tipo                  | Biblioteca               |
| ----------------- | --------------------- | ------------------------ |
| SQLite            | Relacional embutido   | sqflite                  |
| Hive              | Chave-valor em arquivo | `hive_ce` (o original está parado) |
| Drift             | SQLite com tipos e consultas reativas | drift          |
| SharedPreferences | Key-Value             | shared\_preferences      |
| Secure Storage    | Key-Value seguro      | flutter\_secure\_storage |

---

## 7. Integração com Backend

* **HTTP / REST**: `http`, `dio`.
* **gRPC**: pacote `grpc`.
* **GraphQL**: `graphql_flutter`.
* **WebSockets**: `web_socket_channel` ou `socket_io_client`.

---

## 8. Firebase & Serviços de Nuvem

* **Autenticação, Firestore, Storage, Functions**: `firebase_auth`, `cloud_firestore`, `firebase_storage`, `cloud_functions`.
* **Configuração**: `flutterfire configure` para adicionar Firebase a todos targets.

---

## 9. Testes e Qualidade

| Nível          | Framework             | Ação                                      |
| -------------- | --------------------- | ----------------------------------------- |
| **Unitário**   | `test`                | Função e classe, sem interface            |
| **Widget**     | `flutter_test`        | Testar UI em isolamento                   |
| **Integração** | `integration_test`    | Testes end-to-end em dispositivo/emulador |
| **Mocking**    | `mockito`, `mocktail` | Simular dependências                      |

---

## 10. Performance e Otimizações

1. **Evitar rebuilds**: use `const` widgets.
2. **Profiling**: Flutter DevTools (CPU, memória, rendering).
3. **Imagens**: compressão e lazy loading com `cached_network_image`.
4. **Listas longas**: `ListView.builder`, `ReorderableListView`.
5. **Isolates**: processar tarefas pesadas fora do thread principal.

---

## 11. Internacionalização (i18n)

* **Flutter Intl** ou `flutter_localizations`.
* Arquivos ARB em `lib/l10n/`, gerados pelo `intl_utils`.

```yaml
# pubspec.yaml
dependencies:
  flutter_localizations:
    sdk: flutter
flutter:
  generate: true
```

```yaml
# l10n.yaml, na raiz do projeto
arb-dir: lib/l10n
template-arb-file: app_pt.arb
output-localization-file: app_localizations.dart
```

---

## 12. CI/CD e Deploy

* **Codemagic**, **GitHub Actions**, **Bitrise**.
* **Comandos**:

  ```bash
  flutter build appbundle --release   # formato exigido pela Play Store
  flutter build ipa --release         # iOS, em um Mac
  flutter build web --release
  ```
* **Distribuição**: Play Store, App Store, Firebase App Distribution.

---

## 13. Boas Práticas

1. **Arquitetura limpa**: Layers (Presentation, Domain, Data).
2. **Dependency Injection**: `get_it`, `injectable`.
3. **Modularização**: Flutter Modules ou Packages.
4. **Linter e Formatador**: `flutter analyze`, `dart format`.
5. **BLoC / Cubit** para lógica de negócio.
6. **Documentar Widgets** e APIs internas.
7. **Atualizar dependências** com `flutter pub outdated`.
8. **Segurança**: validar e sanitizar entradas, HTTPS obrigatório.

---

## 14. Conclusão

O Flutter permite desenvolver interfaces ricas e de alta performance para múltiplas plataformas a partir de uma única codebase. Compreender seu ciclo de vida de widgets, gerenciamento de estado, integrações e pipelines garante a entrega de aplicações robustas e escaláveis.

---

## Exemplo completo: lista com carregando, erro e vazio

Toda tela que busca dados tem quatro estados. Esquecer um deles é o defeito mais comum:

```dart
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

class Tarefa {
  const Tarefa(this.titulo, {required this.feita});
  final String titulo;
  final bool feita;

  factory Tarefa.fromJson(Map<String, dynamic> j) =>
      Tarefa(j['title'] as String, feita: j['completed'] as bool);
}

Future<List<Tarefa>> buscar(http.Client client) async {
  final r = await client
      .get(Uri.https('jsonplaceholder.typicode.com', '/todos', {'_limit': '10'}))
      .timeout(const Duration(seconds: 10));
  if (r.statusCode != 200) throw Exception('HTTP ${r.statusCode}');
  return (jsonDecode(r.body) as List)
      .map((j) => Tarefa.fromJson(j as Map<String, dynamic>))
      .toList();
}

class TarefasPage extends StatefulWidget {
  const TarefasPage({super.key, required this.client});
  final http.Client client;

  @override
  State<TarefasPage> createState() => _TarefasPageState();
}

class _TarefasPageState extends State<TarefasPage> {
  // Fora do build: senão cada reconstrução faria outra requisição
  late Future<List<Tarefa>> _tarefas = buscar(widget.client);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tarefas')),
      body: FutureBuilder(
        future: _tarefas,
        builder: (context, snap) {
          if (snap.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snap.hasError) {
            return Center(
              child: FilledButton(
                onPressed: () => setState(() {
                  _tarefas = buscar(widget.client);
                }),
                child: const Text('Tentar de novo'),
              ),
            );
          }
          final itens = snap.data!;
          if (itens.isEmpty) return const Center(child: Text('Nada por aqui'));
          return ListView.builder(
            itemCount: itens.length,
            itemBuilder: (_, i) => ListTile(
              title: Text(itens[i].titulo),
              trailing: Icon(itens[i].feita ? Icons.check : Icons.schedule),
            ),
          );
        },
      ),
    );
  }
}
```

### O teste de widget dela

```dart
testWidgets('mostra botão quando a API falha', (tester) async {
  final client = MockClient((_) async => http.Response('', 500));
  await tester.pumpWidget(MaterialApp(home: TarefasPage(client: client)));
  await tester.pumpAndSettle();
  expect(find.text('Tentar de novo'), findsOneWidget);
});
```

`MockClient` vem de `package:http/testing.dart`. Receber o `client` pelo construtor é o que torna o teste possível.

## Recursos modernos do Dart

```dart
// Classes seladas + switch: o compilador avisa se faltar um caso
sealed class Resultado {}
class Ok extends Resultado { Ok(this.valor); final int valor; }
class Falha extends Resultado { Falha(this.motivo); final String motivo; }

String texto(Resultado r) => switch (r) {
  Ok(valor: 0) => 'vazio',
  Ok(:final valor) => 'total $valor',
  Falha(:final motivo) => 'erro: $motivo',
};

// Records: devolver dois valores sem criar classe
(int min, int max) extremos(List<int> xs) =>
    (xs.reduce((a, b) => a < b ? a : b), xs.reduce((a, b) => a > b ? a : b));
```

## Armadilhas

- **Usar `context` depois de um `await`** sem checar `if (!context.mounted) return;`.
- **Não dar `dispose`** em controllers, animações e assinaturas de stream.
- **`setState` no topo da árvore**: reconstrói tudo. Desça o estado para perto de quem usa.
- **`Column` dentro de `ListView` com altura infinita**: "RenderFlex overflowed" ou "unbounded height". Lembre: restrições descem, tamanhos sobem, o pai posiciona.
- **Segredo dentro do app**: pode ser extraído do binário. Deixe no servidor.

## Referências

- [Flutter: documentação](https://docs.flutter.dev/)
- [Entendendo restrições de layout](https://docs.flutter.dev/ui/layout/constraints)
- [Guia de arquitetura do Flutter](https://docs.flutter.dev/app-architecture)
- [Dart: tour da linguagem](https://dart.dev/language)
- Veja também: [Firebase](../../cloud-computing/google-cloud-platform/firebase/firebase.md)
