import {
  $computed,
  $ref,
  $watch,
  $watchEffect,
  $reactive,
  effect,
} from './reactivity'

const count = $ref(11)
const count8 = $computed(() => count.value.toString(8))
const count16 = $computed(() => count.value.toString(16))

const clicks = $ref({ count: 0 })

const incButton = document.getElementById('inc')
const decButton = document.getElementById('dec')

const countEl = document.getElementById('count')
const count8El = document.getElementById('count8')
const count16El = document.getElementById('count16')

const clicksEl = document.getElementById('clicks')

effect(() => {
  countEl.textContent = count.value
  count8El.textContent = count8.value
  count16El.textContent = count16.value
})

effect(() => {
  clicksEl.textContent = clicks.value.count
})

const traceStr = $computed(
  () =>
    `_10 = ${count.value}, _8 = ${count8.value}, _16 = ${count16.value}, clicks = ${clicks.value.count}`
)

effect(() => {
  console.log(traceStr.value)
})

incButton.addEventListener('click', () => {
  count.value++
  clicks.value.count++
})

decButton.addEventListener('click', () => {
  count.value--
  clicks.value.count++
})

clicksEl.addEventListener('click', () => {
  clicks.value.count++
})

// $watch(clicks, (newClicks) => alert(newClicks))
$watchEffect(() => alert(`$watchEffect ${clicks.value.count}`))
