import { esc } from '../core/dom.js'
import { MODE_HINT, MODE_LABEL, MODES, VOTE_SECONDS } from '../core/config.js'
import { header, footer } from './shared.view.js'

export function landingView() {
  return `
    ${header()}
    <main>
      <section class="hero">
        <div class="shell hero-grid">
          <div class="rise">
            <h1>¿Quién será?</h1>
            <p class="lede">La pregunta solo la ve uno. La respuesta nadie la sabe. Todos votan. El grupo decide.</p>
            <a class="btn" style="margin-top:30px" href="#/salas">Comenzar juego</a>
          </div>
          <div class="hero-demo rise" data-ui>
            <div class="demo-card">
              <p class="demo-meta">Pregunta secreta · ronda 3</p>
              <p class="demo-question">¿Quién te parece más guapo/a?</p>
              <p class="small">Escrito en voz alta. Nadie ve tu respuesta.</p>
              <div class="demo-foot">Solo tú ves esta pregunta</div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="shell slips">
          <div class="rise">
            <h2>Así se juega</h2>
            <p style="margin-top:18px;max-width:32ch">Una sala, un código y preguntas que se prestan a reírse, incluso con gente que acabas de conocer.</p>
          </div>
          <div class="slip rise">
            <h3>Crea la sala</h3>
            <div class="slip-row rise"><span>Comparte el código</span><span class="slip-dots"></span><span class="tabular">6 caracteres</span></div>
            <div class="slip-row rise"><span>Elige el modo</span><span class="slip-dots"></span><span class="tabular">${MODES.length} opciones</span></div>
            <h3>Juega una ronda</h3>
            <div class="slip-row rise"><span>Pregunta secreta</span><span class="slip-dots"></span><span class="tabular">1 persona</span></div>
            <div class="slip-row rise"><span>Votación abierta</span><span class="slip-dots"></span><span class="tabular">${VOTE_SECONDS} segundos</span></div>
            <div class="slip-row rise"><span>Cambio de modo</span><span class="slip-dots"></span><span class="tabular">con una frase</span></div>
            <p class="slip-total">Al final: nadie sabe qué respondiste, salvo que tú lo digas.</p>
          </div>
        </div>
      </section>

      <section class="section shell">
        <h2 class="rise">Cuatro modos de jugar</h2>
        <div class="modes" style="margin-top:36px">
          ${MODES.map((mode) => `
            <div class="paper rise">
              <p class="card-title">${esc(MODE_LABEL[mode])}</p>
              <p class="small">${esc(MODE_HINT[mode])}</p>
            </div>`).join('')}
        </div>
        <div class="fragment rise" data-ui style="margin-top:18px">
          <p class="fragment-title">Resultados de la votación</p>
          <p class="fragment-big">¿Quién tiene cara de tener sexo todos los días?</p>
          <div class="fragment-row" style="margin-top:22px">
            <div class="fragment-line rise"><span>Beto</span><span>45%</span></div>
            <div class="fragment-bar"><span style="width:45%"></span></div>
          </div>
          <div class="fragment-row" style="margin-top:14px">
            <div class="fragment-line rise"><span>Diego</span><span>35%</span></div>
            <div class="fragment-bar"><span style="width:35%"></span></div>
          </div>
        </div>
      </section>

    </main>
    ${footer()}`
}
