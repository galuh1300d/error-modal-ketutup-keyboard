import React, { Component } from 'react'
import {
  Text,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native'
import BootstrapStyleSheet from 'react-native-bootstrap-styles'

const bootstrapStyleSheet = new BootstrapStyleSheet()
const s = bootstrapStyleSheet.create()

const inputStyle = [
  s.formControl,
  s.mb3,
  {
    borderWidth: 1,
    borderColor: 'gray',
  },
]

export default class App extends Component {
  state = {
    modalVisible: false,
    email: '',
    password: '',
  }

  openModal = () => this.setState({ modalVisible: true })

  closeModal = () => {
    Keyboard.dismiss()
    this.setState({ modalVisible: false })
  }

  render() {
    return (
      <View style={[s.justifyContentCenter, s.alignItemsCenter, s.h100, s.bgSuccess]}>
        <Modal
          animationType="fade"
          transparent={true}
          visible={this.state.modalVisible}
          onRequestClose={this.closeModal}>
          <View style={styles.modalRoot}>
            {/*
              The backdrop is a sibling of the card instead of an ancestor, so a
              press inside the card can no longer bubble up and dismiss the modal
              while the user is typing.
            */}
            <TouchableOpacity
              testID="modal-backdrop"
              activeOpacity={1}
              style={StyleSheet.absoluteFill}
              onPress={this.closeModal}
            />
            <KeyboardAvoidingView
              pointerEvents="box-none"
              style={styles.modalRoot}
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.modalContent}>
                <View testID="modal-card" style={[s.bgWhite, s.w75, styles.card]}>
                  <View style={[s.mx3, s.mt4]}>
                    <Text style={[s.h5, s.ml3, s.mb3, s.textSecondary]}>Login</Text>
                    <TextInput
                      testID="input-email"
                      style={inputStyle}
                      placeholder="Email"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={this.state.email}
                      onChangeText={(email) => this.setState({ email })}
                    />
                    <TextInput
                      testID="input-password"
                      style={[inputStyle, s.mb2]}
                      placeholder="Password"
                      secureTextEntry
                      value={this.state.password}
                      onChangeText={(password) => this.setState({ password })}
                    />
                    <TouchableOpacity>
                      <Text style={[s.h6, s.mt1, s.textSecondary, s.textRight]}>Lupa Password</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="submit-login"
                      style={[s.btn, s.btnPrimary, s.mt5]}
                      onPress={this.closeModal}>
                      <Text style={[s.textWhite, s.textCenter]}>Login</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </View>
        </Modal>

        <TouchableOpacity
          testID="show-modal"
          style={[s.btn, s.btnPrimary, { width: 150 }]}
          onPress={this.openModal}>
          <Text style={[s.textWhite, s.textCenter]}>Show Modal</Text>
        </TouchableOpacity>
      </View>
    )
  }
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  modalContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
  },
  card: {
    borderRadius: 25,
    paddingBottom: 24,
  },
})
