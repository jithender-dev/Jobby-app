import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsSearch} from 'react-icons/bs'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class Jobs extends Component {
  state = {
    profileDetails: {},
    jobsList: [],
    profileApiStatus: apiStatusConstants.initial,
    jobsApiStatus: apiStatusConstants.initial,
    searchInput: '',
    employmentTypes: [],
    minimumPackage: '',
  }

  componentDidMount() {
    this.getProfile()
    this.getJobs()
  }

  getProfile = async () => {
    this.setState({profileApiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')

    const response = await fetch('https://apis.ccbp.in/profile', {
      headers: {Authorization: `Bearer ${jwtToken}`},
    })

    if (response.ok) {
      const data = await response.json()
      this.setState({
        profileDetails: data.profile_details,
        profileApiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({profileApiStatus: apiStatusConstants.failure})
    }
  }

  getJobs = async () => {
    this.setState({jobsApiStatus: apiStatusConstants.inProgress})
    const {searchInput, employmentTypes, minimumPackage} = this.state
    const jwtToken = Cookies.get('jwt_token')

    const employmentTypesString = employmentTypes.join(',')

    const apiUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentTypesString}&minimum_package=${minimumPackage}&search=${searchInput}`

    const response = await fetch(apiUrl, {
      headers: {Authorization: `Bearer ${jwtToken}`},
    })

    if (response.ok) {
      const data = await response.json()
      const updatedJobs = data.jobs.map(each => ({
        id: each.id,
        title: each.title,
        rating: each.rating,
        companyLogoUrl: each.company_logo_url,
        employmentType: each.employment_type,
        location: each.location,
        packagePerAnnum: each.package_per_annum,
        jobDescription: each.job_description,
      }))

      this.setState({
        jobsList: updatedJobs,
        jobsApiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({jobsApiStatus: apiStatusConstants.failure})
    }
  }

  onChangeSearch = event => {
    this.setState({searchInput: event.target.value})
  }

  onClickSearch = () => {
    const {searchInput} = this.state
    if (searchInput.trim() !== '') {
      this.getJobs() // Triggering API call with updated search input
    }
  }

  onChangeEmploymentType = event => {
    const {employmentTypes} = this.state
    const {value} = event.target

    if (employmentTypes.includes(value)) {
      this.setState(
        prev => ({
          employmentTypes: prev.employmentTypes.filter(each => each !== value),
        }),
        this.getJobs,
      )
    } else {
      this.setState(
        prev => ({employmentTypes: [...prev.employmentTypes, value]}),
        this.getJobs,
      )
    }
  }

  onChangeSalaryRange = event => {
    this.setState({minimumPackage: event.target.value}, this.getJobs)
  }

  renderProfileSuccessView = () => {
    const {profileDetails} = this.state
    return (
      <div className="profile-card">
        <img
          src={profileDetails.profile_image_url}
          alt="profile"
          className="profile-img"
        />
        <h1 className="profile-name">{profileDetails.name}</h1>
        <p className="profile-bio">{profileDetails.short_bio}</p>
      </div>
    )
  }

  renderProfileFailureView = () => (
    <div className="profile-failure">
      <button type="button" onClick={this.getProfile}>
        Retry
      </button>
    </div>
  )

  renderProfileLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height={50} width={50} />
    </div>
  )

  renderProfileSection = () => {
    const {profileApiStatus} = this.state

    switch (profileApiStatus) {
      case apiStatusConstants.success:
        return this.renderProfileSuccessView()
      case apiStatusConstants.failure:
        return this.renderProfileFailureView()
      case apiStatusConstants.inProgress:
        return this.renderProfileLoader()
      default:
        return null
    }
  }

  renderJobsSuccessView = () => {
    const {jobsList} = this.state
    const {history} = this.props

    if (jobsList.length === 0) {
      return (
        <div className="no-jobs-view">
          <img
            src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
            alt="no jobs"
          />
          <h1>No Jobs Found</h1>
          <p>We could not find any jobs. Try other filters</p>
        </div>
      )
    }

    return (
      <ul className="jobs-list">
        {jobsList.map(each => (
          <li
            key={each.id}
            className="job-card"
            onClick={() => history.push(`/jobs/${each.id}`)}
          >
            <div className="job-header">
              <img
                src={each.companyLogoUrl}
                alt="company logo"
                className="company-logo"
              />
              <div>
                <h1>{each.title}</h1>
                <p>{each.rating}</p>
              </div>
            </div>

            <p>
              {each.location} {each.employmentType} {each.packagePerAnnum}
            </p>

            <hr />

            <p>{each.jobDescription}</p>
          </li>
        ))}
      </ul>
    )
  }

  renderJobsFailureView = () => (
    <div className="failure-view">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
      />
      <h1>Oops! Something Went Wrong</h1>
      <button type="button" onClick={this.getJobs}>
        Retry
      </button>
    </div>
  )

  renderJobsLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height={50} width={50} />
    </div>
  )

  renderJobsSection = () => {
    const {jobsApiStatus} = this.state

    switch (jobsApiStatus) {
      case apiStatusConstants.success:
        return this.renderJobsSuccessView()
      case apiStatusConstants.failure:
        return this.renderJobsFailureView()
      case apiStatusConstants.inProgress:
        return this.renderJobsLoader()
      default:
        return null
    }
  }

  render() {
    const {employmentTypesList, salaryRangesList} = this.props
    const {searchInput} = this.state

    return (
      <>
        <Header />
        <div className="jobs-container">
          <div className="filters-section">
            {this.renderProfileSection()}

            <h1 className="filter-heading">Employment Type</h1>
            <ul className="filters-list">
              {employmentTypesList.map(each => (
                <li key={`employment-${each.employmentTypeId}`}>
                  <input
                    type="checkbox"
                    id={each.employmentTypeId}
                    value={each.employmentTypeId}
                    onChange={this.onChangeEmploymentType}
                  />
                  <label htmlFor={each.employmentTypeId}>{each.label}</label>
                </li>
              ))}
              {salaryRangesList.map(each => (
                <li key={`salary-${each.salaryRangeId}`}>
                  <input
                    type="radio"
                    name="salary"
                    id={each.salaryRangeId}
                    value={each.salaryRangeId}
                    onChange={this.onChangeSalaryRange}
                  />
                  <label htmlFor={each.salaryRangeId}>{each.label}</label>
                </li>
              ))}
            </ul>
          </div>

          <div className="jobs-section">
            <h1>Description</h1>
            <div className="search-bar">
              <input
                type="search"
                value={searchInput}
                onChange={this.onChangeSearch}
                placeholder="Search"
              />
              <button
                type="button"
                data-testid="searchButton"
                onClick={this.onClickSearch}
              >
                <BsSearch />
              </button>
            </div>

            {this.renderJobsSection()}
          </div>
        </div>
      </>
    )
  }
}

export default Jobs
