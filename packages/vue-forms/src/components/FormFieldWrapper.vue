<template>
  <Field
    v-slot="{ errors, data, setData, onBlur, onFocus }"
    :form="form"
    :path="path"
  >
    <component
      :is="component"
      :on-blur="onBlur"
      :on-focus="onFocus"
      :model-value="data"
      :errors="errors"
      :name="path"
      @update:model-value="setData"
      v-bind="withoutUndefined({...componentProps, ...$attrs})"
    >
      <slot />

      <!-- https://vue-land.github.io/faq/forwarding-slots#passing-all-slots -->
      <template
        v-for="(_, slotName) in $slots"
        #[slotName]="slotProps"
      >
        <slot :name="slotName" v-bind="slotProps ?? {}" />
      </template>
    </component>
  </Field>
</template>

<script
  setup
  lang="ts"
  generic="
    TData extends FormDataDefault,
    TPath extends Paths<TData>,
    TComponent extends Component,
    TDataOut = TData
  "
>
import { omitBy } from 'lodash-es'
import { type Component } from 'vue'
import type { ComponentProps } from 'vue-component-type-helpers'
import type { Paths } from '../types/util.ts'
import type { Form, FormDataDefault } from '../types/form.ts'
import Field from './Field.vue'

export interface FormFieldWrapperProps<
  TData extends FormDataDefault,
  TPath extends string,
  TComponent,
  TDataOut = TData,
> {
  component: TComponent
  componentProps: Omit<ComponentProps<TComponent>, 'modelValue' | 'update:modelValue' | 'errors'>
  form: Form<TData, TDataOut>
  path: TPath
}

defineOptions({
  inheritAttrs: false,
})

defineProps<FormFieldWrapperProps<TData, TPath, TComponent, TDataOut>>()

defineSlots<Record<string, (props: any) => any>>()

const withoutUndefined = (bindings: Record<string, unknown>) => omitBy(bindings, value => value === undefined)
</script>
