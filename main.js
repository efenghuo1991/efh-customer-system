import App from './App'
import store from './store'

// #ifndef VUE3
import * as Vue from 'vue'
import './uni.promisify.adaptor'
import shareMixin from '@/mixins/shareMixin';
Vue.config.productionTip = false
const app = new Vue({
  store,
  ...App
})
Vue.mixin(shareMixin);
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
//import sharePlugin from './plugins/sharePlugin'
export function createApp() {
  const app = createSSRApp(App)  
  //app.use(sharePlugin)
  app.use(store)
  return {
    app
  }
}
// #endif
