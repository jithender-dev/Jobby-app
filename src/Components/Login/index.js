import {Component} from 'react'
import {Redirect} from 'react-router-dom'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import './index.css'

class Login extends Component {
  state = {
    username: '',
    password: '',
    errorMsg: '',
    showError: false,
    isLoading: false,
  }

  onChangeUsername = e => {
    this.setState({username: e.target.value})
  }

  onChangePassword = e => {
    this.setState({password: e.target.value})
  }

  submitForm = async e => {
    e.preventDefault()

    const {username, password} = this.state
    const {history} = this.props

    if (username === '' || password === '') {
      this.setState({
        errorMsg: 'Username or Password is invalid',
        showError: true,
        isLoading: false,
      })
      return
    }

    this.setState({isLoading: true})

    const response = await fetch('https://apis.ccbp.in/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({username, password}),
    })

    const data = await response.json()

    if (response.ok) {
      Cookies.set('jwt_token', data.jwt_token, {expires: 30})
      history.replace('/')
    } else {
      this.setState({
        errorMsg: data.error_msg,
        showError: true,
        isLoading: false,
      })
    }
  }

  render() {
    const {username, password, showError, errorMsg, isLoading} = this.state
    const token = Cookies.get('jwt_token')

    if (token !== undefined) return <Redirect to="/" />

    return (
      <div className="login-container">
        <form className="login-form-container" onSubmit={this.submitForm}>
          <img
            src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
            alt="website logo"
            className="login-logo"
          />

          <label htmlFor="username" className="label">
            USERNAME
          </label>

          <input
            id="username"
            className="input"
            value={username}
            onChange={this.onChangeUsername}
            placeholder="Username"
          />

          <label htmlFor="password" className="label">
            PASSWORD
          </label>

          <input
            id="password"
            type="password"
            className="input"
            value={password}
            onChange={this.onChangePassword}
          />

          <button className="login-btn" type="submit">
            {isLoading ? (
              <div className="loader-container" data-testid="loader">
                <Loader
                  type="ThreeDots"
                  color="#ffffff"
                  height="50"
                  width="50"
                />
              </div>
            ) : (
              'Login'
            )}
          </button>

          {showError && <p className="error">*{errorMsg}</p>}
        </form>
      </div>
    )
  }
}

export default Login
