import { esc } from '../core/dom.js'
import { header, footer, mark } from './shared.view.js'

export function enterView(state) {
  const { nickname = '', joinCode = '', error = '' } = state

  return `
    ${header()}
    <main>
      <section class="hero enter-hero">
        <div class="shell hero-grid">
          <div class="rise">
            <h1 class="enter-title">Entra a una sala</h1>
            <p class="lede">Crea una sala nueva o escribe el código que te pasaron. Cada persona juega desde su propio celular.</p>
          </div>
          <div class="hero-demo rise" data-ui>
            <div class="demo-card">
              <p class="demo-meta">Sala lista · 5 jugadores</p>
              <p class="demo-question code" style="font-size:clamp(2rem,4vw,3.5rem)">4K7M2P</p>
              <p class="small">Ana, Beto, Camila, Diego y tú. El anfitrión elige el modo.</p>
              <div class="demo-foot">Comparte este código para jugar</div>
            </div>
          </div>
        </div>
      </section>

      <section class="section shell" style="padding-block:48px clamp(64px,9vw,110px)">
        <div class="split">
          <div class="paper rise">
            <p class="card-title">Ya tengo un código</p>
            <form data-form="join" class="stack">
              <label class="small" for="join-code">Código de la sala</label>
              <input class="input code" id="join-code" data-input="join-code" maxlength="6" autocomplete="off" placeholder="ABC234" value="${esc(joinCode)}" aria-describedby="join-help" />
              <p class="small" id="join-help">Seis letras o números. Te lo pasa quien creó la sala.</p>
              <button class="btn btn-block" type="submit">Unirme a la sala</button>
            </form>
          </div>

          <div class="paper rise">
            <p class="card-title">Quiero crear una</p>
            <form data-form="create" class="stack">
              <label class="small" for="new-name">Tu nombre</label>
              <input class="input" id="new-name" data-input="nickname" maxlength="24" placeholder="Tu nombre" value="${esc(nickname)}" autocomplete="off" />
              <p class="small">Aparecerás con un número en la lista de jugadores. Serás el anfitrión.</p>
              <button class="btn btn-block" type="submit">Crear sala nueva</button>
            </form>
          </div>
        </div>
        ${error ? `<p class="error" style="margin-top:24px" role="alert">${esc(error)}</p>` : ''}
        <p class="small" style="margin-top:24px"><a class="link-ink" href="#/">Volver al inicio</a></p>
      </section>

      <section class="section shell" style="padding-top:0">
        <h2 class="rise">Así se ve la sala</h2>
        <div class="modes" style="margin-top:32px">
          <div class="fragment rise" data-ui>
            <p class="fragment-title">Lista de jugadores</p>
            <div class="fragment-line rise"><span>1</span><span>${mark()} Anfitrión</span></div>
            <div class="fragment-line rise"><span>2</span><span>Beto</span></div>
            <div class="fragment-line rise"><span>3</span><span>Camila</span></div>
          </div>
          <div class="fragment rise" data-ui>
            <p class="fragment-title">Pregunta secreta</p>
            <p class="fragment-big" style="font-size:clamp(1.25rem,2vw,1.75rem)">Solo tú ves esta pregunta</p>
            <p class="small" style="margin-top:16px">Los demás solo ven a quién le estás preguntando.</p>
          </div>
          <div class="fragment rise" data-ui>
            <p class="fragment-title">Votación</p>
            <p class="fragment-big" style="font-size:clamp(1.25rem,2vw,1.75rem)">Beto 45%</p>
            <div class="fragment-bar" style="margin-top:18px"><span style="width:45%"></span></div>
            <p class="small" style="margin-top:16px">Todos votan y al final se ven los porcentajes.</p>
          </div>
        </div>
      </section>
    </main>
    ${footer()}`
}
