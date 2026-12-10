import React from 'react'
import { Keyboard, Modal } from 'react-native'
import renderer from 'react-test-renderer'
import App from '../App'

let tree

const press = (testID) => tree.root.findByProps({ testID }).props.onPress()

// The Modal composite stays in the tree even while hidden (its children are
// still mounted), so "open" has to be read from its `visible` prop.
const modalVisible = () => tree.root.findAllByType(Modal)[0].props.visible === true
const cardCount = () =>
  tree.root.findAll((n) => n.props && n.props.testID === 'modal-card').length

const openModal = () => press('show-modal')
const appInstance = () => tree.root.findByType(App).instance

beforeEach(() => {
  tree = renderer.create(<App />)
})

afterEach(() => {
  tree.unmount()
})

describe('login modal keyboard handling', () => {
  it('starts closed', () => {
    expect(modalVisible()).toBe(false)
  })

  it('opens from the Show Modal button', () => {
    openModal()
    expect(modalVisible()).toBe(true)
    // composite + host instances both carry the testID
    expect(cardCount()).toBeGreaterThan(0)
  })

  it('closes when the backdrop is pressed', () => {
    openModal()
    press('modal-backdrop')
    expect(modalVisible()).toBe(false)
  })

  // Regression: the old layout wrapped the card inside the dismissing
  // touchable, so a tap anywhere on the card - including the tap meant to
  // dismiss the keyboard - closed the modal while typing.
  it('does not render the card inside the dismissing backdrop', () => {
    openModal()
    const backdrop = tree.root.findByProps({ testID: 'modal-backdrop' })
    const cardInsideBackdrop = backdrop.findAll(
      (n) => n.props && n.props.testID === 'modal-card',
    )
    expect(cardInsideBackdrop.length).toBe(0)
    expect(modalVisible()).toBe(true)
  })

  it('stays open while typing in the email field', () => {
    openModal()
    const email = tree.root.findByProps({ testID: 'input-email' })
    email.props.onChangeText('user@example.com')
    expect(appInstance().state.email).toBe('user@example.com')
    expect(modalVisible()).toBe(true)
  })

  it('dismisses the keyboard and closes on submit', () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss')
    openModal()
    press('submit-login')
    expect(dismiss).toHaveBeenCalled()
    expect(modalVisible()).toBe(false)
    dismiss.mockRestore()
  })

  it('closes on Android hardware back', () => {
    openModal()
    tree.root.findAllByType(Modal)[0].props.onRequestClose()
    expect(modalVisible()).toBe(false)
  })
})
