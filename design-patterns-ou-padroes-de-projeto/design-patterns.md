# Guia Completo de Design Patterns (Padrões de Projetos)

Este guia aborda, em nível avançado, os principais **Design Patterns** de software, categorizados em **Criacionais**, **Estruturais** e **Comportamentais**, trazendo descrição, uso, vantagens e exemplos de código em C#.

---

## 1. Introdução

Design Patterns são soluções reutilizáveis para problemas recorrentes no desenvolvimento de software. Definidos por Gamma, Helm, Johnson e Vlissides (GoF), eles promovem **coesão**, **baixo acoplamento**, **flexibilidade** e **manutenibilidade**.

### Benefícios

* Comunicam arquiteturas complexas de forma padronizada.
* Auxiliam na escalabilidade e extensão do sistema.
* Facilitam testes automatizados e refatoração.

---

## 2. Padrões Criacionais

### 2.1 Singleton

Garante uma única instância de uma classe.

```csharp
public sealed class Singleton {
    private static readonly Lazy<Singleton> instance =
        new Lazy<Singleton>(() => new Singleton());

    public static Singleton Instance => instance.Value;
    private Singleton() { /* inicialização */ }
}
```

**Uso**: gerenciadores de configuração, fábricas de recursos.

### 2.2 Factory Method

Define uma interface para criar objeto, adiando a instanciação para subclasses.

```csharp
// Produto
public interface IConnection { void Connect(); }
public class SqlConnection : IConnection { public void Connect() {/*...*/} }
public class OracleConnection : IConnection { public void Connect() {/*...*/} }

// Creator
public abstract class DbFactory {
    public abstract IConnection CreateConnection();
}
public class SqlFactory : DbFactory {
    public override IConnection CreateConnection() => new SqlConnection();
}
public class OracleFactory : DbFactory {
    public override IConnection CreateConnection() => new OracleConnection();
}
```

**Uso**: sistemas de plugins, drivers de banco de dados.

### 2.3 Abstract Factory

Agrupa fábricas relacionadas sem expor classes concretas.

```csharp
public interface IGUIFactory {
    IButton CreateButton();
    ICheckbox CreateCheckbox();
}
public class WinFactory : IGUIFactory {
    public IButton CreateButton() => new WinButton();
    public ICheckbox CreateCheckbox() => new WinCheckbox();
}
public class MacFactory : IGUIFactory {
    public IButton CreateButton() => new MacButton();
    public ICheckbox CreateCheckbox() => new MacCheckbox();
}
```

**Uso**: interfaces multiplataforma, temas de UI.

### 2.4 Builder

Separa a construção de um objeto complexo de sua representação.

```csharp
public class Car { /* propriedades como Engine, Wheels etc. */ }
public interface ICarBuilder {
    void BuildEngine();
    void BuildWheels();
    Car GetResult();
}
public class SportsCarBuilder : ICarBuilder {
    private Car car = new Car();
    public void BuildEngine() => car.Engine = "V8";
    public void BuildWheels() => car.Wheels = "Sport";
    public Car GetResult() => car;
}

// Diretor
public class Director {
    public Car Construct(ICarBuilder builder) {
        builder.BuildEngine();
        builder.BuildWheels();
        return builder.GetResult();
    }
}
```

**Uso**: criação de relatórios, objetos com múltiplas configurações.

### 2.5 Prototype

Clona objetos existentes sem depender de suas classes concretas.

```csharp
public abstract class Prototype {
    public abstract Prototype Clone();
}
public class ConcretePrototype : Prototype {
    public int Data;
    public override Prototype Clone() => (Prototype)MemberwiseClone();
}
```

**Uso**: criação dinâmica de objetos, redução de overhead de inicialização.

---

## 3. Padrões Estruturais

### 3.1 Adapter

Converte a interface de uma classe em outra interface esperada pelo cliente.

```csharp
// Cliente espera ILogger
public interface ILogger { void Log(string msg); }
public class LegacyLogger { public void WriteLog(string m) {/*...*/} }

// Adapter
public class LoggerAdapter : ILogger {
    private readonly LegacyLogger legacy;
    public LoggerAdapter(LegacyLogger legacy) { this.legacy = legacy; }
    public void Log(string msg) => legacy.WriteLog(msg);
}
```

**Uso**: integração com bibliotecas legadas.

### 3.2 Decorator

Adiciona responsabilidades a um objeto dinamicamente.

```csharp
public interface IComponent { void Operation(); }
public class ConcreteComponent : IComponent { public void Operation() {/*...*/} }
public abstract class Decorator : IComponent {
    protected IComponent component;
    protected Decorator(IComponent c) { component = c; }
    public virtual void Operation() => component.Operation();
}
public class LoggingDecorator : Decorator {
    public LoggingDecorator(IComponent c) : base(c) {}
    public override void Operation() {
        Console.WriteLine("Before");
        base.Operation();
        Console.WriteLine("After");
    }
}
```

**Uso**: logging, compressão, segurança.

### 3.3 Facade

Oferece interface simplificada para subsistemas complexos.

```csharp
public class Mortgage { /* subsistema */ }
public class Loan { /* subsistema */ }
public class Credit { /* subsistema */ }

public class BankFacade {
    private readonly Mortgage m = new Mortgage();
    private readonly Loan l = new Loan();
    private readonly Credit c = new Credit();
    public bool IsEligible(Customer cust, int amount) {
        return m.Check(cust, amount) && l.Check(cust) && c.Check(cust);
    }
}
```

**Uso**: APIs de alto nível, gateways.

### 3.4 Composite

Trata objetos individuais e composições de forma uniforme.

```csharp
public interface IGraphic { void Draw(); }
public class Dot : IGraphic { public void Draw() => Console.WriteLine("Dot"); }
public class CompositeGraphic : IGraphic {
    private readonly List<IGraphic> children = new();
    public void Add(IGraphic g) => children.Add(g);
    public void Draw() => children.ForEach(c => c.Draw());
}
```

**Uso**: árvores, elementos de UI.

### 3.5 Proxy

Fornece um substituto ou placeholder para outro objeto.

```csharp
public interface IService { void Request(); }
public class RealService : IService { public void Request() {/*...*/} }

public class ProxyService : IService {
    private RealService real;
    public void Request() {
        if (real == null) real = new RealService();
        // controle de acesso, logging etc.
        real.Request();
    }
}
```

**Uso**: lazy loading, controle de acesso.

---

## 4. Padrões Comportamentais

### 4.1 Strategy

Define família de algoritmos, encapsula cada um e os torna intercambiáveis.

```csharp
public interface IStrategy { void Execute(); }
public class ConcreteStrategyA : IStrategy { public void Execute() {/*...*/} }
public class Context {
    private IStrategy strategy;
    public Context(IStrategy s) { strategy = s; }
    public void DoBusiness() => strategy.Execute();
}
```

**Uso**: validações, ordenações.

### 4.2 Observer

Define dependência um-para-muitos para notificar objetos automaticamente.

```csharp
public interface IObserver { void Update(); }
public interface ISubject {
    void Attach(IObserver o);
    void Detach(IObserver o);
    void Notify();
}
public class ConcreteSubject : ISubject {
    private List<IObserver> observers = new();
    public void Attach(IObserver o) => observers.Add(o);
    public void Detach(IObserver o) => observers.Remove(o);
    public void Notify() {
        foreach (var o in observers.ToArray()) o.Update(); // cópia: alguém pode se desligar no meio
    }
}
```

**Uso**: eventos, UI reativa.

### 4.3 Command

Encapsula requisições em objetos, permitindo parametrização e enfileiramento.

```csharp
public interface ICommand { void Execute(); }
public class LightOnCommand : ICommand {
    private Light light;
    public LightOnCommand(Light l) { light = l; }
    public void Execute() => light.On();
}
public class Invoker {
    private ICommand command;
    public void SetCommand(ICommand c) => command = c;
    public void Invoke() => command.Execute();
}
```

**Uso**: undo/redo, filas de tarefas.

### 4.4 Chain of Responsibility

Evita acoplamento entre remetente e receptor, passando a requisição por cadeia.

```csharp
public abstract class Handler {
    protected Handler next;
    public void SetNext(Handler h) => next = h;
    public abstract void Handle(Request req);
}
public class ConcreteHandlerA : Handler {
    public override void Handle(Request req) {
        if (req.Type == RequestType.A) {/* trata */}
        else next?.Handle(req);
    }
}
```

**Uso**: processamento de eventos, filtros.

---

## 5. Conclusão

O domínio de Design Patterns facilita a criação de software robusto e escalável. Use-os como ferramenta de comunicação e guia arquitetural, adaptando cada padrão ao contexto do projeto e evitando sobreengenharia.

---

## Qual padrão para qual problema

| Sintoma no código | Padrão a considerar |
| --- | --- |
| `if tipo == ...` que cresce a cada novo caso | Strategy; Factory se o `if` escolhe a classe |
| `if estado == ...` repetido em vários métodos | State |
| Construtor com dez parâmetros | Builder, ou parâmetros nomeados se a linguagem tiver |
| Biblioteca externa com interface incômoda | Adapter |
| Várias chamadas para uma tarefa simples | Facade |
| Acrescentar log, cache ou retentativa sem mexer na classe | Decorator |
| Uma mudança precisa avisar vários lugares | Observer |
| Desfazer, enfileirar ou registrar ações | Command |

## Exemplo executável: três padrões em dez linhas cada

Em linguagens com funções de primeira classe, muitos padrões encolhem:

```python run
# Strategy: uma função basta
fretes = {'pac': lambda kg: 10 + 2 * kg, 'retirada': lambda kg: 0}
print(fretes['pac'](3), fretes['retirada'](3))  # => 16 0

# Decorator: acrescenta comportamento por fora
def tentar(vezes):
    def envolve(f):
        def nova(*args):
            for i in range(1, vezes + 1):
                try:
                    return f'{f(*args)} (tentativa {i})'
                except ConnectionError:
                    if i == vezes:
                        raise
        return nova
    return envolve

quedas = iter([True, True, False])

@tentar(3)
def buscar():
    if next(quedas):
        raise ConnectionError
    return 'ok'

print(buscar())  # => ok (tentativa 3)

# Command com desfazer: guarda a operação inversa
texto, historico = [], []
def digitar(palavra):
    texto.append(palavra)
    historico.append(texto.pop)

digitar('olá'); digitar('mundo')
historico.pop()()
print(texto)     # => ['olá']
```

## Armadilhas

- **Padrão antes do problema**: uma interface com uma única implementação e nenhuma perspectiva de outra é só burocracia.
- **Singleton como variável global**: esconde dependência e atrapalha testes. Crie um objeto só na inicialização e passe adiante.
- **Confundir pelos diagramas**: Strategy e State têm o mesmo desenho; Adapter, Decorator e Proxy também se parecem. O que distingue é a **intenção**.

## Estudos deste repositório

- **Behavioral patterns**: [Chain of Responsibility](behavioral-patterns/chain-of-resposibility/chain-of-resposibility.md), [Command](behavioral-patterns/command/command.md), [Iterator](behavioral-patterns/iterator/iterator.md), [Mediator](behavioral-patterns/mediator/mediator.md), [Memento](behavioral-patterns/memento/memento.md), [Observer](behavioral-patterns/observer/observer.md), [State](behavioral-patterns/state/state.md), [Strategy](behavioral-patterns/stategy/strategy.md), [Template Method](behavioral-patterns/template-method/template-method.md), [Unit of Work](behavioral-patterns/unit-of-work/unit-of-work.md), [Visitor](behavioral-patterns/visitor/visitor.md)
- **Creational patterns**: [Abstract Factory](creational-patterns/abstract-factory/abstract-factory.md), [Builder](creational-patterns/builder/builder.md), [Factory Method](creational-patterns/factory-method/factory-method.md), [Prototype](creational-patterns/prototype/prototype.md), [Singleton](creational-patterns/singleton/singleton.md)
- **Structural patterns**: [Adapter](structural-patterns/adapter/adapter.md), [Bridge](structural-patterns/bridge/bridge.md), [Composite](structural-patterns/composite/composite.md), [Decorator](structural-patterns/decorator/decorator.md), [Facade](structural-patterns/facade/facade.md), [Flyweight](structural-patterns/flyweight/flyweight.md), [Proxy](structural-patterns/proxy/proxy.md), [Registry](structural-patterns/registry/registry.md)

## Referências

- [Refactoring Guru: Design Patterns (em português)](https://refactoring.guru/pt-br/design-patterns)
- [SourceMaking](https://sourcemaking.com/design_patterns)
- [Peter Norvig: Design Patterns in Dynamic Languages](https://norvig.com/design-patterns/)
- Veja também: [SOLID](../engineering-principles/solid/solid.md)
