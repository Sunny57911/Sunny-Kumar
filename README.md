# 🌍 Sunny Kumar | Personal Portfolio Website
> **Transforming Climate Data into Actionable Energy Insights**

A modern, responsive, multi-page portfolio website showcasing my work in **Climate Science, Renewable Energy, Energy System Modelling, Artificial Intelligence, and Data Analytics**. The website is designed to highlight my professional journey, research contributions, technical expertise, and projects through an interactive and visually engaging experience.

---

## 🌐 Live Website
**Portfolio:** 
> https://sunny57911.github.io/Sunny-Kumar/

**GitHub Repository:** 
> https://github.com/Sunny57911/Sunny-Kumar


---

# 👨‍💻 About Me
I'm **Sunny Kumar**, a **Meteorologist and Climate & Energy Modelling Consultant** passionate about solving real-world climate and energy challenges using data-driven approaches.

My work focuses on:
* 🌍 Climate Change
* ⚡ Energy System Modelling
* ☀ Renewable Energy Assessment
* 🤖 Artificial Intelligence & Machine Learning
* 📈 Climate Analytics
* 🛰 GIS & Spatial Analysis
* 🔋 Just Transition & Net-Zero Planning
* 🌱 Sustainable Development

---

# ✨ Website Features
* Modern multi-page responsive design
* Atmospheric, instrument-panel inspired dark theme
* Smooth scroll-reveal animations
* Interactive, filterable project showcase with a details modal
* Professional experience timeline
* Skills visualization (competency radar chart)
* Live, embedded state energy dashboards
* Downloadable CV
* Contact section with form + meeting booking
* Mobile-first responsive layout
* Zero build step — pure static site, works straight from disk

---

# 🚀 Technologies Used

### Frontend
* HTML5
* CSS3 (custom properties / design tokens, no preprocessor)
* JavaScript (vanilla, ES6)

### Libraries & Services
* Font Awesome (icons)
* Google Fonts — Space Grotesk, IBM Plex Sans, IBM Plex Mono
* Plotly (embedded energy dashboards)
* Web3Forms (contact form)
* Calendly (meeting booking)

---

# 🌎 Research Domains
* Climate Modelling
* Meteorology
* Renewable Energy
* Energy Transition
* Just Transition & Net-Zero Planning
* Energy System Modelling
* AI for Climate
* Machine Learning
* Numerical Weather Prediction
* GIS & Spatial Analysis

---

# 💼 Featured Projects
Some highlighted projects showcased in this portfolio include:
* ⚡ PyPSA Energy System Models
* 🌍 Just Transition & Net-Zero Planning
* ☀ Renewable Energy Potential Assessment
* 🌪 WRF Weather & Cyclone Modelling
* 🤖 AI-based Climate Prediction
* 📊 State Energy Database Dashboards (Jharkhand, North East India)
* 🛰 GIS-Based Renewable Resource Mapping
* 🌊 Downscaled & Bias-Corrected Climate Datasets

---

# 📱 Responsive Design
The portfolio is optimized for:
* Desktop
* Laptop
* Tablet
* Mobile

---

## Project structure

```
portfolio/
├── index.html
├── about.html
├── experience.html
├── expertise.html
├── projects.html
├── contact.html
├── state-energy-database-jharkhand.html
├── state-energy-database-ner.html
└── assets/
    ├── css/       # tokens.css + one stylesheet per shared component/page
    ├── js/        # components.js (shared navbar/footer) + one script per page
    ├── img/       # photo, logos, favicon
    ├── files/     # downloadable CV
    └── data/      # embedded dashboard HTML (Plotly exports)
```

---

# 🎨 Design Highlights
* Glassmorphism UI
* Atmospheric gradients & isobar-inspired backgrounds
* Interactive cards
* Smooth transitions
* Animated statistics
* Career timeline animations
* Creative, mono/display typography pairing
* Minimal yet professional aesthetics

---

# 📈 Future Enhancements
* Blog section
* Publications page
* Interactive project demos
* Certifications
* Awards & achievements
* Visitor analytics
* Multi-language support

---

# 📬 Connect With Me
**LinkedIn**
> https://www.linkedin.com/in/sunny57911/

**GitHub**
> https://github.com/Sunny57911

**ResearchGate**
> https://www.researchgate.net/profile/Sunny-Kumar-110

**Email**
> [sunnykumar57911@gmail.com](mailto:sunnykumar57911@gmail.com)

---

# 🤝 Contributions
Suggestions, ideas, and feedback are always welcome.
If you'd like to contribute or have recommendations, feel free to open an issue or submit a pull request.

---

# ⭐ Support
If you found this project helpful or inspiring:

⭐ Star this repository
🍴 Fork it
📢 Share it with others

---

## Running locally

No install, no build — just open a page in a browser:

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
open index.html        # macOS
# or just double-click index.html
```

Optionally, serve it over HTTP (recommended if you plan to deploy the same way):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```
---

## Updating the CV

The CV is generated from `gen_cv.py` (not included in this export) using
reportlab. To edit content, update the experience/education/skills text on
the About and Experience pages first, then regenerate the PDF to match, or
edit the PDF directly with any PDF editor.

---

# 📄 License
This project is licensed under the **MIT License**.
Content and imagery are © Sunny Kumar. Feel free to fork the structure/code for your own portfolio, but please swap out the personal content, photos, and CV before publishing.

---


---

# 🔒 Privacy & Consent
* `assets/js/consent.js` + `assets/css/consent.css` — cookie banner, **Your Privacy & Consent Choices** dialog, and consent gating (Calendly and map dashboards stay off until allowed).
* Footer links on every page: Privacy Policy, Cookie Policy, Terms of Service, **Cookie Settings**.
* Contact form has two required consent checkboxes; the consent record is sent with the request.
* Policy pages: `privacy-policy.html`, `cookie-policy.html`, `terms-of-service.html` (styles in `assets/css/legal.css`). Review the wording before relying on it as legal advice.
