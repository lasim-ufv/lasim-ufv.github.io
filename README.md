# Site do LaSIM – Laboratório de Simulações Moleculares

Site bilíngue (inglês / português) feito com **Jekyll**, pronto para o **GitHub Pages**.
Todo o conteúdo do dia a dia fica em arquivos de texto simples (`.yml` e `.md`), que podem ser editados direto no site do GitHub.

---

## 1. Como colocar no ar (uma vez só)

1. Crie um repositório no GitHub. De preferência numa **organização** do grupo (ex.: `lasim-lab`), para vários membros poderem editar.
   - Se o repositório se chamar `lasim-lab.github.io`, o site fica em `https://lasim-lab.github.io`.
   - Com outro nome (ex.: `site`), o endereço fica `https://lasim-lab.github.io/site`.
2. Envie **todos** os arquivos desta pasta para o repositório (botão *Add file → Upload files*, ou `git push`).
3. Abra **`_config.yml`** e ajuste:
   - `url` e `baseurl` (veja os comentários no próprio arquivo – com repositório de outro nome, `baseurl: "/site"`);
   - instituição, endereço, e-mail e redes sociais;
   - `lab_authors` (nomes que ficam em negrito nas publicações).
4. No repositório: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, escolha `main` e `/ (root)` e salve.
5. Em 1–2 minutos o site estará no ar. A partir daí, **cada commit atualiza o site automaticamente** (acompanhe na aba *Actions*).

**Domínio próprio** (ex.: `lasim.suauniversidade.br`): crie um arquivo `CNAME` na raiz contendo só o domínio, peça ao setor de TI um registro DNS do tipo CNAME apontando para `lasim-lab.github.io`, e coloque `url: "https://lasim.suauniversidade.br"` e `baseurl: ""` no `_config.yml`.

---

## 2. Onde editar cada coisa

| O que | Arquivo(s) |
|---|---|
| Nome, endereço, e-mail, redes sociais | `_config.yml` |
| Textos do menu, botões e rodapé (EN e PT) | `_data/i18n.yml` |
| Ordem das abas do menu | `_data/navigation.yml` |
| **Sobre nós** | `about.md` (EN) e `pt/about.md` (PT) |
| **Linhas de pesquisa** (título, resumo, imagem) | `_data/research.yml` |
| Texto completo de cada linha | `research/<linha>.md` e `pt/research/<linha>.md` |
| **Publicações** | `_data/publications.yml` |
| **Equipe** | `_data/team.yml` + fotos em `assets/img/team/` |
| **Recursos** (softwares, dados, tutoriais) | `_data/resources.yml` + arquivos em `assets/files/` |
| **Notícias** | `_posts/` (EN) e `pt/_posts/` (PT) |
| **Carrossel de projetos** (página inicial) | `_data/carousel.yml` + imagens em `assets/img/projects/` |
| Cores e fontes | topo de `assets/css/style.css` (variáveis em `:root`) e link das fontes em `_includes/head.html` |
| Mascote (página inicial, Sobre nós, 404) | `assets/img/mascot.webp` |
| Logo do cabeçalho e rodapé | `assets/img/logo-mark.webp` |
| Ícone da aba / celular | `assets/img/favicon.png` e `assets/img/apple-touch-icon.png` |
| Logo original com fundo transparente (alta resolução) | `assets/img/brand/lasim-mascot-transparent.png` |
| Imagem de fundo da página inicial | `assets/img/hero.svg` |

> Os dados de exemplo (pessoas, artigos, recursos) são **fictícios**: substitua-os antes de divulgar o site.

---

## 3. Tarefas comuns

### Adicionar uma publicação
Abra `_data/publications.yml`, copie um bloco e preencha. A lista é agrupada por ano e numerada sozinha:
```yaml
- year: 2027
  authors: "Silva, M. A.; Souza, J. P."
  title: "Título do artigo"
  journal: "J. Chem. Theory Comput."
  volume: "23"
  pages: "100–110"
  doi: "10.1021/acs.jctc.7b00000"
```

### Adicionar um membro
1. Envie a foto (quadrada, ~600×600 px, `.jpg`) para `assets/img/team/`.
2. Em `_data/team.yml`, copie um bloco na seção certa:
```yaml
    - name: Nome Sobrenome
      role_en: PhD Student
      role_pt: Doutoranda
      photo: /assets/img/team/nome.jpg
      links:
        lattes: http://lattes.cnpq.br/0000000000000000
        orcid: https://orcid.org/0000-0000-0000-0000
```
Quando alguém sair do grupo, mova o bloco para a seção `alumni`.

### Publicar uma notícia
Crie `_posts/2027-03-15-nome-curto.md`:
```markdown
---
title: Paper accepted in JCTC
image: /assets/img/news/foto.jpg   # opcional
---
Texto da notícia em **Markdown**.
```
Para a versão em português, crie `pt/_posts/2027-03-15-nome-curto.md` **com o mesmo nome de arquivo**.
Se a tradução ainda não existir, a notícia aparece no site em português marcada “(em inglês)”.

### Trocar as imagens e legendas do carrossel (página inicial)
1. Envie a imagem para `assets/img/projects/` – de preferência horizontal 4:3 (ex.: 1200×900 px), `.jpg` ou `.webp`, até ~300 KB.
2. Em `_data/carousel.yml`, edite (ou copie) um bloco:
```yaml
- image: /assets/img/projects/minha-figura.jpg
  alt_en: Short description of the image
  alt_pt: Descrição curta da imagem
  title_en: Project title
  title_pt: Título do projeto
  caption_en: One or two sentences explaining the project.
  caption_pt: Uma ou duas frases explicando o projeto.
  link: /research/pet/        # opcional
```
A ordem dos slides é a ordem do arquivo. O carrossel troca sozinho a cada 7 segundos (pausa quando o mouse está sobre ele), tem botões, indicadores, aceita arrastar com o dedo e as setas do teclado. Para mudar o tempo, altere `data-interval="7000"` em `_includes/carousel.html`.

### Disponibilizar um arquivo (Resources)
Envie o arquivo para `assets/files/` e acrescente um item com `file: /assets/files/nome.pdf` em `_data/resources.yml`.
Para arquivos grandes (> 50 MB) ou dados que precisam de DOI, use Zenodo/figshare e informe o link em `url:`.

### Criar uma nova linha de pesquisa
1. Acrescente um bloco em `_data/research.yml` (com um `slug`, ex.: `catalysis`).
2. Copie `research/quantum-chemistry.md` para `research/catalysis.md`, mudando `line:`, `title:` e `permalink:`.
3. Faça o mesmo em `pt/research/`.
Ela aparece sozinha no submenu, na página inicial e na página Research.

---

## 4. Como funciona a tradução

- O inglês fica na raiz (`/about/`) e o português em `/pt/` (`/pt/about/`), com os **mesmos caminhos**.
- O botão **EN | PT** no cabeçalho leva à mesma página no outro idioma. Se a página traduzida não existir, leva à página inicial (ou à lista de notícias) do outro idioma.
- Na primeira visita, quem tem o navegador em português é levado para `/pt/`. A escolha feita no botão fica salva. Para desativar, use `auto_language_redirect: false` no `_config.yml`.
- Equipe, publicações e recursos vêm dos mesmos arquivos `_data/` nos dois idiomas: só os campos `_en`/`_pt` mudam.
- A tradução é feita por vocês (não é automática), então o texto em português fica com a qualidade que vocês escreverem.

---

## 5. Identidade visual

**Cores (paleta 2a)**

| Papel | Cor | Uso |
|---|---|---|
| Verde principal | `#062C24` | títulos, menu, links, rodapé, faixa "Join us" |
| Verde-limão | `#9EF01A` | botões, etiquetas, marca-texto, aba ativa – **sempre com texto verde escuro por cima** |
| Texto | `#0B1411` | texto corrido |
| Faixas | `#F2F5F3` | fundos de seção e cabeçalho das páginas internas |
| Fundo | `#FFFFFF` | fundo geral |

Regra de legibilidade: o verde-limão nunca é usado como cor de texto sobre fundo branco.

**Fontes:** IBM Plex Sans (títulos e texto) e IBM Plex Mono (rótulos, datas, etiquetas, detalhes "// ...").

**Destaque em limão:** em textos dos arquivos `_data/i18n.yml` ou das páginas, use `<mark>palavra</mark>`.

## 6. Testar no computador (opcional)

Precisa de Ruby instalado:
```bash
bundle install
bundle exec jekyll serve
```
e abra `http://localhost:4000`. Não é obrigatório: dá para editar tudo pelo GitHub e ver o resultado no site publicado.

## Estrutura

```
_config.yml          configurações gerais
_data/               conteúdo estruturado (equipe, publicações, recursos, menus, textos)
_includes/           pedaços de HTML reutilizados (cabeçalho, rodapé, listas)
_layouts/            modelos de página
_posts/              notícias em inglês
pt/                  páginas e notícias (pt/_posts/) em português
research/            páginas das linhas de pesquisa (inglês)
assets/css|js|img|files
```
