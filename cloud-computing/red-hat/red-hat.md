# Guia Completo de Red Hat

Este guia apresenta, em nível avançado, o **Red Hat Enterprise Linux (RHEL)** e o ecossistema da Red Hat para ambientes corporativos, cobrindo arquitetura, instalação, gerenciamento de pacotes, segurança, automação, contêineres e boas práticas.

---

## 1. Introdução ao Ecossistema Red Hat

* **Red Hat Enterprise Linux (RHEL)**: distribuição Linux corporativa com suporte comercial.
* **Projetos upstream**: Fedora (inovação rápida), CentOS Stream (pré-lançamento RHEL).
* **Produtos associados**:

  * **Red Hat Satellite**: gestão de ciclo de vida e patching de RHEL.
  * **Red Hat Ansible Automation Platform**: automação de TI.
  * **Red Hat OpenShift**: plataforma de contêineres Kubernetes.

---

## 2. Arquitetura e Edições do RHEL

* **Edições**:

  * **Server**: workloads genéricos.
  * **Workstation**: desktop corporativo.
  * **CoreOS**: minimal, para contêineres.
* **Suporte de Hardware**: certificações de ISVs e OEMs.
* **Modelos de Suporte**:

  * Cada versão principal tem 10 anos de ciclo de vida, com extensão paga (ELS). *Standard* e *Premium* são níveis de atendimento.
* **Versões**: RHEL 8 (2019), 9 (2022) e 10 (2025).

---

## 3. Instalação e Registro

### 3.1 Preparação

* Requisitos mínimos: 2 CPU, 4 GB RAM, 20 GB disco.
* Arquiteturas suportadas: x86\_64, ARM 64, IBM Power e IBM Z. O RHEL 10 exige x86-64-v3.

### 3.2 Instalação via ISO

1. **Download** do RHEL ISO no Customer Portal.
2. **Criar mídia**: `dd` ou ferramentas de gravação.
3. **Passos**:

   * Selecionar idioma e layout de teclado.
   * Configurar rede e hostname.
   * Particionamento (LVM recomendado).
   * Selecionar pacotes e Add-ons (Developer Tools, Virtualization).

### 3.3 Registro e Subscrição

```bash
# Com chave de ativação, a senha não fica no histórico do shell
sudo subscription-manager register --org=<ORG_ID> --activationkey=<CHAVE>
subscription-manager status
sudo subscription-manager repos --enable=codeready-builder-for-rhel-9-$(arch)-rpms
```

* **Simple Content Access**: hoje basta registrar; o antigo `attach --pool` não é mais necessário.
* **Repos**: AppStream, BaseOS, Extras, Supplementary.

---

## 4. Gestão de Pacotes com DNF/YUM

* **DNF** em RHEL 8+: transacional, depsolver melhorado.
* **Comandos**:

  * `dnf install <pkg>`, `dnf update`, `dnf remove`.
  * `dnf module list`, `dnf module enable <stream>` para AppStream modules (RHEL 8 e 9; o 10 não usa módulos).
  * `dnf config-manager` para gerenciar repositorios.
  * `dnf history` para reverter transações.

---

## 5. Administração de Sistema

### 5.1 Systemd e Serviços

* Gerenciar unidades:

  ```bash
  systemctl start|stop|restart <service>
  systemctl enable|disable <service>
  systemctl status <service>
  ```
* Logs com **journalctl**:

  ```bash
  journalctl -u <service> -f
  journalctl --since today
  ```

### 5.2 Gerenciamento de Usuários e Permissões

* **Users/Groups**: `useradd`, `usermod`, `groupadd`.
* **Sudo**: configurar em `/etc/sudoers.d/` via `visudo`.
* **Control Groups (cgroups)**: limitar recursos por usuário ou serviço.

### 5.3 Rede e Firewall

* **NetworkManager**: `nmcli`, `nmtui` para configurar conexões.
* **Firewalld** (default): zonas e serviços.

  ```bash
  firewall-cmd --zone=public --add-service=http --permanent
  firewall-cmd --reload
  ```

### 5.4 Armazenamento

* **LVM**: criar physical volumes, volume groups, logical volumes.
* **XFS** (default): tuning e quotas de projetos.
* **Multipath** para storage corporativo.
* **NVMe**: ajuste de scheduler I/O (mq-deadline ou none).

---

## 6. Segurança e Hardening

### 6.1 SELinux

* Modos: `Enforcing`, `Permissive`, `Disabled`.
* Ferramentas: `sestatus`, `semanage`, `audit2allow`, `restorecon`.
* Práticas:

  * Nunca desabilitar, usar permissive para debug.
  * Definir contextos corretos em volumes montados.

### 6.2 PAM e Políticas de Senha

* Arquivos: `/etc/pam.d/system-auth`, `/etc/security/pwquality.conf`.
* Configurar complexidade e histórico de senhas.

### 6.3 STIG e CIS Benchmarks

* Utilizar Ansible playbooks para conformidade.
* Auditorias automatizadas com **OpenSCAP**.

  ```bash
  oscap xccdf eval --profile xccdf_org.ssgproject.content_profile_cis /usr/share/xml/scap/ssg/content/ssg-rhel9-ds.xml
  ```

---

## 7. Virtualização e Contêineres

### 7.1 KVM/QEMU

* Pacotes: `@virt`, `libvirt`, `virt-install`, `virt-manager`.
* Gerenciar VMs:

  ```bash
  virsh list --all
  virt-install --name vm1 --memory 2048 --vcpus 2 --disk size=20 --cdrom /iso/rhel.iso
  ```
* Redes: NAT, bridge.

### 7.2 Contêineres com Podman

* Substituto rootless para Docker.

  ```bash
  podman run -d --name web -p 8080:8080 registry.access.redhat.com/ubi9/httpd-24
  ```
* **Builds** com `buildah`, serviços com **Quadlet** (abaixo), manifesto com `podman kube generate`.

---

## 8. Automação com Ansible

* **Ansible modules** para RHEL: `ansible.builtin.dnf`, `community.general.redhat_subscription`, `ansible.posix.selinux`, `ansible.posix.firewalld`.
* **Inventário dinâmico**: Satellite, AWS, etc.
* **Galaxy roles** oficiais da Red Hat.

---

## 9. Gerenciamento de Ciclo de Vida: Satellite

* **Red Hat Satellite**: provisioning PXE, patch management, config management.
* **Katello** plugin: gerencia conteúdo (repos, errata).
* **Provisioning**: hosts, activation keys, content views.

---

## 10. Observabilidade e Diagnóstico

* **Performance Co-Pilot (PCP)**, **tuned** profiles.
* **Metrics**: **Prometheus Node Exporter**, **Grafana**.
* **Tracing**: **eBPF** (`bcc-tools`, `bpftrace`), **SystemTap**.

---

## 11. Atualizações e Patching

* **Leapp** para upgrades in-place entre versões principais (7→8, 8→9, 9→10).
* **dnf upgrade**, só segurança: `dnf upgrade --security`; um aviso específico: `dnf upgrade --advisory=RHSA-xxxx:xxxx`.
* **Satellite** ou **Ansible** para escala.

---

## 12. Boas Práticas e Considerações Finais

1. **Mantenha subscrição ativa** para updates de segurança.
2. **Automatize auditorias** regulares com OpenSCAP.
3. **Use containers rootless** para isolamento.
4. **Aplique políticas SELinux** desde o design.
5. **Implemente CI/CD** para entrega de configs (Ansible).
6. **Monitore métricas** de host e aplicações.
7. **Teste upgrades** em ambientes isolados.
8. **Documente processos** e armazene em repositório Git.

---

## Conclusão

O ecossistema Red Hat oferece soluções robustas para ambientes corporativos, desde o sistema operacional até automação e orquestração de contêineres. Seguindo as práticas apresentadas, você garantirá segurança, escalabilidade e eficiência operacional.

---

## Laboratório: publicar um site com SELinux ligado

```bash
sudo dnf install -y httpd
sudo mkdir -p /srv/site && echo "olá" | sudo tee /srv/site/index.html
sudo sed -i 's|/var/www/html|/srv/site|g' /etc/httpd/conf/httpd.conf
sudo systemctl enable --now httpd
curl localhost                       # 403: o SELinux não deixa o httpd ler /srv/site
```

O conserto certo é dar o **rótulo** certo, não desligar o SELinux:

```bash
sudo ausearch -m avc -ts recent                                  # o que foi negado
sudo semanage fcontext -a -t httpd_sys_content_t '/srv/site(/.*)?'
sudo restorecon -Rv /srv/site
curl localhost                       # olá
sudo firewall-cmd --permanent --add-service=http && sudo firewall-cmd --reload
```

Porta fora do padrão: `sudo semanage port -a -t http_port_t -p tcp 8888`. Conexão do httpd a um banco: `sudo setsebool -P httpd_can_network_connect_db on`.

## Container como serviço, sem root (Quadlet)

```ini
# ~/.config/containers/systemd/web.container
[Container]
Image=registry.access.redhat.com/ubi9/httpd-24
PublishPort=8080:8080
Volume=%h/site:/var/www/html:Z

[Service]
Restart=always

[Install]
WantedBy=default.target
```

```bash
systemctl --user daemon-reload
systemctl --user start web
loginctl enable-linger $USER   # continua rodando depois do logout
```

O `:Z` rotula o volume para o SELinux. Sem ele, o container não lê a pasta.

## O mesmo com Ansible

```yaml
- hosts: web
  become: true
  tasks:
    - name: Instala o Apache
      ansible.builtin.dnf:
        name: httpd
        state: present
    - name: Libera HTTP no firewall
      ansible.posix.firewalld:
        service: http
        permanent: true
        immediate: true
        state: enabled
    - name: Liga e habilita o serviço
      ansible.builtin.service:
        name: httpd
        state: started
        enabled: true
```

## Alternativas compatíveis

AlmaLinux e Rocky Linux acompanham o RHEL sem custo. O **CentOS Stream** vem **antes** do RHEL: serve para testar o que está chegando. O CentOS Linux clássico acabou em 2024. A Red Hat também oferece uma assinatura gratuita de desenvolvedor, para até 16 sistemas.

## Armadilhas

- **`setenforce 0` como solução**: some o sintoma e a proteção.
- **Regra de firewall sem `--permanent`** some no reboot; só com `--permanent`, não vale agora. Faça os dois.
- **`chmod 777`**: não resolve negação do SELinux.
- **Atualizar o kernel e não reiniciar**: `dnf needs-restarting -r` diz se precisa.

## Referências

- [RHEL: documentação](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/)
- [Ciclo de vida do RHEL](https://access.redhat.com/support/policy/updates/errata)
- [Podman: Quadlet](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html)
- [Red Hat Developer](https://developers.redhat.com/)
- Veja também: [Linux](../../cpu/linux/linux.md), [OpenShift](openshift/openshift.md)
