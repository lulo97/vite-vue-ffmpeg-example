import { reactive } from "vue"

export type Route = {
  path: string
  component: any
}

class SimpleRouter {
  private routes: Route[]
  public state = reactive({
    currentPath: window.location.pathname
  })

  constructor(routes: Route[]) {
    this.routes = routes

    window.addEventListener("popstate", () => {
      this.state.currentPath = window.location.pathname
    })
  }

  push(path: string) {
    if (path === this.state.currentPath) return

    window.history.pushState({}, "", path)
    this.state.currentPath = path
  }

  get currentComponent() {
    const match = this.routes.find(
      route => route.path === this.state.currentPath
    )
    return match?.component ?? null
  }
}

export default SimpleRouter
