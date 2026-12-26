# Guia Completo de Firebase

Este guia apresenta, de forma detalhada e avançada, o **Firebase**, a plataforma de desenvolvimento de aplicações móveis e web do Google, cobrindo seus principais produtos, arquitetura, SDKs, práticas recomendadas, segurança, CI/CD e exemplos práticos.

---

## 1. Visão Geral do Firebase

* **Firebase** é uma plataforma Backend-as-a-Service (BaaS) que oferece um conjunto integrado de serviços para acelerar o desenvolvimento de apps:

  * **Autenticação** (Auth)
  * **Banco de dados em tempo real** (Realtime Database)
  * **Firestore** (NoSQL de próxima geração)
  * **Cloud Functions** (Funções serverless)
  * **Hosting** (Hospedagem estática)
  * **Cloud Storage** (Armazenamento de arquivos)
  * **Cloud Messaging** (FCM para notificações)
  * **Analytics**, **Performance Monitoring**, **Crashlytics**
  * **Remote Config**, **A/B Testing**, **App Distribution**
* Integração nativa com Google Cloud Platform e escalabilidade automática.

---

## 2. Configuração Inicial

1. **Criar projeto no Firebase Console** ([https://console.firebase.google.com](https://console.firebase.google.com)).
2. **Registrar apps** (iOS, Android, Web) e obter credenciais (
   `google-services.json`, `GoogleService-Info.plist`, configuração JS).
3. **Instalar Firebase CLI**:

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init
   ```

   * Selecione produtos (Hosting, Firestore, Functions, Emulators).
   * Configure diretórios e regras de segurança.

---

## 3. Autenticação (Firebase Auth)

### 3.1 Métodos de Login Suportados

* **Email/Senha**
* **Provedores OAuth**: Google, Facebook, Twitter, GitHub
* **Telefone (SMS OTP)**
* **Login Anônimo**
* **SAML / OpenID Connect** para identidade corporativa

### 3.2 Exemplo de Login com Email/Senha (Web)

```js
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
const auth = getAuth();

// Registrar
await createUserWithEmailAndPassword(auth, email, password);
// Logar
await signInWithEmailAndPassword(auth, email, password);
```

---

## 4. Realtime Database vs Firestore

| Aspecto        | Realtime Database              | Firestore                          |
| -------------- | ------------------------------ | ---------------------------------- |
| Modelo         | JSON tree                      | Coleções / Documentos (NoSQL)      |
| Escalabilidade | Vertical (shards via location) | Horizontal (multi-region, shards)  |
| Consultas      | Simples, por um campo          | Rich queries, índices compostos    |
| Offline        | Suporte básico                 | Suporte avançado, SDK completo     |
| Transações     | Atômicas em um ponto da árvore | ACID multi-documento               |
| Preço          | GB/mês, download, conexões     | Leituras, escritas, exclusões e GB |

---

## 5. Cloud Firestore

### 5.1 Operações Básicas (Web SDK)

```js
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
const db = getFirestore();

// Criar ou substituir
await setDoc(doc(db, 'users', 'alice'), { age: 30 });
// Adicionar auto-ID
await addDoc(collection(db, 'posts'), { title: 'Olá', body: '...' });
// Ler documento
const snap = await getDoc(doc(db, 'users', 'alice'));
// Consultas
const q = query(collection(db, 'posts'), where('title', '==', 'Olá'));
const posts = await getDocs(q);
```

### 5.2 Regras de Segurança

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Usuário só lê/escreve seu próprio perfil
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Coleção posts pública leitura, só autor pode escrever
    match /posts/{postId} {
      allow read: if true;
      // Na criação ainda não existe resource; o dado novo está em request.resource
      allow create: if request.auth != null
        && request.resource.data.authorId == request.auth.uid;
      allow update: if request.auth != null
        && resource.data.authorId == request.auth.uid
        && request.resource.data.authorId == resource.data.authorId;
      allow delete: if request.auth != null
        && resource.data.authorId == request.auth.uid;
    }
  }
}
```

---

## 6. Realtime Database

### 6.1 Operações Básicas (Web SDK)

```js
import { getDatabase, ref, set, get, onValue } from 'firebase/database';
const rtdb = getDatabase();

// Escrever
await set(ref(rtdb, 'users/alice'), { age: 30 });
// Ler
const snap = await get(ref(rtdb, 'users/alice'));
// Escutar
onValue(ref(rtdb, 'posts'), snapshot => { console.log(snapshot.val()); });
```

### 6.2 Regras de Segurança

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    }
  }
}
```

---

## 7. Cloud Functions

* Execução serverless em Node.js/Typescript.
* **Triggers**:

  * **HTTP** (`onRequest`)
  * **Firestore** (`onDocumentCreated`, `onDocumentUpdated`)
  * **Auth** (bloqueio antes de criar conta ou entrar)
  * **Pub/Sub**, **Storage**, **Analytics**

### 7.1 Exemplo HTTP Function (Typescript)

```ts
import { onRequest } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { initializeApp } from 'firebase-admin/app';

initializeApp();

export const hello = onRequest({ region: 'southamerica-east1' }, (req, res) => {
  res.send('Olá do Cloud Functions!');
});

export const aoCriarPost = onDocumentCreated('posts/{postId}', async (event) => {
  // Pode ser entregue mais de uma vez: use event.id para não repetir o efeito
  console.log(event.params.postId, event.data?.data());
});
```

---

## 8. Hosting e Deploy

```bash
firebase deploy --only hosting                       # só hosting
firebase deploy --only firestore,functions           # só BD e funções
firebase deploy                                     # tudo
```

* **CLI** configura canal, targets e deploy preview.

---

## 9. Cloud Storage

### 9.1 Upload/Download (Web SDK)

```js
import { getStorage, ref as sref, uploadBytes, getDownloadURL } from 'firebase/storage';
const storage = getStorage();
const fileRef = sref(storage, `uploads/${auth.currentUser.uid}/image.png`);
await uploadBytes(fileRef, file);
const url = await getDownloadURL(fileRef);
```

### 9.2 Regras de Segurança

```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /uploads/{userId}/{allPaths=**} {
      allow read: if true; // público: qualquer pessoa com o caminho lê
      allow write: if request.auth != null && request.auth.uid == userId
        && request.resource.size < 5 * 1024 * 1024
        && request.resource.contentType.matches('image/.*');
    }
  }
}
```

---

## 10. Cloud Messaging (FCM)

* **Push notifications** para iOS, Android e Web.
* **Server SDK** (Node, Java, Python) para envio de mensagens.

```js
import * as admin from 'firebase-admin';
admin.messaging().send({
  token: deviceToken,
  notification: { title: 'Olá', body: 'Mensagem FCM' }
});
```

---

## 11. Analytics, Performance e Crashlytics

* **Analytics**: eventos customizados (`logEvent`).
* **Performance Monitoring**: traces, HTTP/S network tracing.
* **Crashlytics**: coleta e relatório de falhas em apps móveis.

---

## 12. Emuladores e Desenvolvimento Local

```bash
firebase emulators:start --only auth,firestore,functions,hosting
```

* Teste com SDK apontando para portas dos emuladores.

---

## 13. Integração CI/CD

* **GitHub Actions**:

  ```yaml
  # Credencial temporária por OIDC; o FIREBASE_TOKEN está obsoleto
  permissions:
    contents: read
    id-token: write
  steps:
    - uses: actions/checkout@v7
    - uses: google-github-actions/auth@v3
      with:
        workload_identity_provider: ${{ vars.WIF_PROVIDER }}
        service_account: ${{ vars.DEPLOY_SA }}
    - run: npx firebase-tools deploy --only hosting,firestore --project meu-projeto
  ```
* **Fastlane** para apps iOS/Android integrando Crashlytics e App Distribution.

---

## 14. Boas Práticas e Considerações

1. **Gerenciar Regras de Segurança**: versionar `firestore.rules` e `storage.rules`.
2. **Estratégia de Indexação** no Firestore: defina índices compostos em `firestore.indexes.json`.
3. **Limitar leituras e gravações**: paginar consultas e usar `limit()`, `where()`.
4. **Manter SDKs atualizados** para obter correções de segurança.
5. **Use Tokens Customizados** para controlar claims adicionais.
6. **Monitore Cotas** e orçamentos do projeto.
7. **Tenha estratégia de backup**: exportação periódica do Firestore.
8. **Use Cloud Functions com moderação**: planos pagos consideram invocações.

---

## 15. Conclusão

Firebase fornece um ecossistema completo para desenvolvimento rápido de apps escaláveis, integrando autenticação, banco de dados, funções serverless, hosting e observabilidade. Dominar seus serviços, segurança e pipelines CI/CD é essencial para construir produtos robustos e ágeis.

---

## Testar as regras de segurança

As regras **são** o seu back-end: qualquer pessoa pode chamar o Firestore direto, sem passar pela sua tela. Teste o que deve ser **negado**:

```js
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';

const env = await initializeTestEnvironment({
  projectId: 'demo-teste', // o prefixo demo- garante que nada real é tocado
  firestore: { rules: readFileSync('firestore.rules', 'utf8') },
});

const ana = env.authenticatedContext('ana').firestore();
await assertSucceeds(setDoc(doc(ana, 'posts/1'), { authorId: 'ana', title: 'oi' }));
await assertFails(setDoc(doc(ana, 'posts/2'), { authorId: 'bia', title: 'em nome de outra' }));

await env.cleanup();
```

```bash
firebase emulators:exec --only firestore "node regras.test.mjs"
```

## Modelar e pagar pouco

O Firestore cobra por documento lido. Uma lista de 50 posts que busca o autor de cada um custa 100 leituras.

- Copie `autorNome` e `autorFoto` para dentro do post e atualize com uma função quando mudarem.
- Conte com `getCountFromServer()` em vez de baixar os documentos.
- Pagine com `startAfter(ultimoDoc)`; pular com *offset* cobra pelos pulados.
- Desligue o `onSnapshot` ao sair da tela.
- Configure alertas de orçamento. **Alerta avisa, não corta o gasto.**

## Armadilhas

- **`allow read, write: if true`** "só para desenvolver": é o vazamento mais comum. Use os emuladores.
- **Esconder a chave de API do app web**: ela só identifica o projeto e é pública. Quem protege são as regras e o App Check.
- **Regra não é filtro**: a consulta precisa ter o `where` compatível, ou falha inteira.
- **Contador muito disputado**: muitas escritas por segundo no mesmo documento geram conflito. Divida em vários e some.
- **Admin SDK ignora as regras**: valide a permissão no código da função.

## Referências

- [Firebase: documentação](https://firebase.google.com/docs)
- [Regras de segurança do Firestore](https://firebase.google.com/docs/firestore/security/get-started)
- [Testes de regras](https://firebase.google.com/docs/rules/unit-tests)
- [Preços](https://firebase.google.com/pricing)
- Veja também: [Cloud Functions](../cloud-functions/cloud-functions.md), [NoSQL](../../../database/nosql/nosql.md)
