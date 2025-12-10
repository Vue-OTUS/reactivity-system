let currentEffect = null

// $ref(1)
// $ref({f: 1})
export function $ref(initValue) {
  const dep = new Dep()
  let value = _isObject(initValue) ? $reactive(initValue) : initValue

  return {
    get value() {
      dep.track()
      return value
    },

    set value(newValue) {
      value = newValue
      dep.trigger()
    },
  }
}

// const sr = $shallowRef(123)
export function $shallowRef(initValue) {
  const dep = new Dep()
  let value = initValue

  return {
    get value() {
      dep.track()
      return value
    },

    set value(newValue) {
      value = newValue
      dep.trigger()
    },
  }
}

// const c = $computed(() => $ref.value + 123)
// 1) c.value
// 2) effect(() => c.value)
export function $computed(computedFn) {
  return {
    get value() {
      return computedFn()
    },
  }
}

// $watch($ref, (newValue) => console.log(newValue))
export function $watch(target, watchFn) {
  if (target.value === undefined) {
    throw new Error(`Target must be $ref`)
  }

  effect(() => watchFn(target.value))
}

// $watchEffect(() => console.log(newValue))
export const $watchEffect = effect

// target -> Map(key -> dep)
const targetToProps = new WeakMap()
function _getDep(target, key) {
  let props = targetToProps.get(target)
  if (!props) {
    props = new Map()
    targetToProps.set(target, props)
  }

  let dep = props.get(key)
  if (!dep) {
    dep = new Dep()
    props.set(key, dep)
  }

  return dep
}

function _isObject(maybeObject) {
  return Object.prototype.toString.call(maybeObject) === '[object Object]'
}

// const r = $reactive({key1: {nested: val}})
// r.key1.nested
// r.key1.nested = newValue
export function $reactive(obj) {
  return new Proxy(obj, {
    get(target, key, receiver) {
      _getDep(target, key).track()
      const value = Reflect.get(target, key, receiver)
      return _isObject(value) ? $reactive(value) : value
    },
    set(target, key, newValue, receiver) {
      Reflect.set(target, key, newValue, receiver)
      _getDep(target, key).trigger()

      return true
    },
  })
}

class Dep {
  #subs = new Set()

  track() {
    if (currentEffect) {
      this.#subs.add(currentEffect)
    }
  }

  trigger() {
    this.#subs.forEach((effectFn) => effectFn())
  }
}

export function effect(effectFn) {
  currentEffect = effectFn

  try {
    effectFn()
  } finally {
    currentEffect = null
  }
}
