import { esc } from '../core/dom.js'
import { header, footer } from './shared.view.js'

export function enterView(state) {
  const { nickname = '', joinCode = '', error = '' } = state

  return `
    ${header()}
    <main>
      <section class="hero enter-hero">
        <div class="shell hero-grid">
          <div class="rise">
            <h1 class="enter-title">Entra a una sala</h1>
            <p class="lede">Elige cómo empieza la partida de tu grupo.</p>
          </div>
        </div>
      </section>

      <section class="section shell" style="padding-block:48px clamp(64px,9vw,110px)">
        <div class="split">
          <div class="paper rise">
            <p class="card-title">Ya tengo un código</p>
            <form data-form="join" class="stack">
              <label class="small" for="join-name">Tu nombre</label>
              <input class="input" id="join-name" data-input="nickname" maxlength="24" placeholder="Tu nombre" value="${esc(nickname)}" autocomplete="off" />
              <label class="small" for="join-code">Código de la sala</label>
              <input class="input code" id="join-code" data-input="join-code" maxlength="6" autocomplete="off" placeholder="ABC234" value="${esc(joinCode)}" aria-describedby="join-help" />
              <p class="small" id="join-help">Seis letras o números. Te lo pasa quien creó la sala.</p>
              <button class="btn btn-block" type="submit">Unirme a la sala</button>
            </form>
          </div>

          <div class="paper rise">
            <p class="card-title">Quiero crear una</p>
            <form data-form="create" class="stack">
              <p class="muted">Usaremos el nombre que escribiste en “Ya tengo un código”.</p>
              <p class="small">Aparecerás con un número en la lista de jugadores. Serás el anfitrión.</p>
              <button class="btn btn-block" type="submit">Crear sala nueva</button>
            </form>
          </div>
        </div>
        ${error ? `<p class="error" style="margin-top:24px" role="alert">${esc(error)}</p>` : ''}
        <p class="small" style="margin-top:24px"><a class="link-ink" href="#/">Volver al inicio</a></p>
      </section>

    </main>
    ${footer()}`
}
