import { describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
import FormFieldWrapper from '../src/components/FormFieldWrapper.vue'
import { useForm } from '../src/composables/useForm'

const Input = defineComponent({
  props: {
    name: String,
    label: String,
    modelValue: String,
    errors: Array,
    onBlur: Function,
    onFocus: Function,
  },

  setup(props) {
    return () => h('label', {
      'data-name': props.name,
      'data-errors': JSON.stringify(props.errors),
      'data-has-blur': String(typeof props.onBlur === 'function'),
    }, [props.label, h('input', { value: props.modelValue })])
  },
})

function render(componentProps: Record<string, unknown>, attrs: Record<string, unknown> = {}) {
  const form = useForm({
    initialData: { email: 'a@b.ch' },
    errors: {
      general: [],
      propertyErrors: { email: ['Invalid'] },
    },
  })
  const root = document.createElement('div')

  createApp({
    render: () => h(FormFieldWrapper, {
      form,
      path: 'email',
      component: Input,
      componentProps,
      ...attrs,
    }),
  }).mount(root)

  return root.querySelector('label')!
}

describe('FormFieldWrapper', () => {
  it('binds the field to the component', async () => {
    const label = render({ label: 'E-Mail' })
    await nextTick()

    expect(label.textContent).toBe('E-Mail')
    expect(label.dataset.name).toBe('email')
    expect(label.dataset.errors).toBe('["Invalid"]')
    expect(label.dataset.hasBlur).toBe('true')
    expect(label.querySelector('input')!.value).toBe('a@b.ch')
  })

  it('ignores undefined component props and attributes', async () => {
    const label = render(
      {
        label: 'E-Mail',
        name: undefined,
        errors: undefined,
      },
      {
        onBlur: undefined,
        modelValue: undefined,
      },
    )
    await nextTick()

    expect(label.dataset.name).toBe('email')
    expect(label.dataset.errors).toBe('["Invalid"]')
    expect(label.dataset.hasBlur).toBe('true')
    expect(label.querySelector('input')!.value).toBe('a@b.ch')
  })

  it('lets defined component props and attributes override the field bindings', async () => {
    const label = render({
      label: 'E-Mail',
      name: 'custom',
    }, { errors: ['Override'] })
    await nextTick()

    expect(label.dataset.name).toBe('custom')
    expect(label.dataset.errors).toBe('["Override"]')
  })
})
