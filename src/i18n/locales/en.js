const englishTranslations = {
  common: {
    welcome: "Welcome",
    login: "Login",
    signup: "Sign Up",
    logout: "Logout",
    username: "Username",
    password: "Password",
    email: "Email",
    confirm: "Confirm",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    submit: "Submit"
  },
  signup: {
    signup_title: "Sign Up for Math++",
    subtitle: "Mathematics as the boat, algorithm as the paddle",
    confirm_password: "Confirm Password",
    phone_number: "Phone Number",
    terms: "I agree to the Terms of Service",
    return_login: "Return to Login",
    signup_success: "Sign up successful!",
    signup_failed: "Sign up failed, please try again!",
    please_fill: "Please fill in all fields correctly",
    enter_username: "Please enter username",
    enter_password: "Please enter password",
    confirm_password_text: "Please confirm password",
    enter_email: "Please enter email",
    enter_code: "Please enter verification code",
    get_code: "Get code",
    resend_in: "Resend in {seconds} seconds",
    agreement: "I have read and agree to the ",
    user_agreement: "User Agreement",
    agree_required: "Please read and agree to the User Agreement",
    password_mismatch: "The two passwords you entered do not match!",
    invalid_email: "Please enter a valid email address!",
    username_exists: "Username already exists",
    invalid_input: "Invalid input data",
    network_error: "Network error, please try again",
    unexpected_error: "An unexpected error occurred",
    password_strength: {
      strong: "Strong",
      medium: "Medium",
      weak: "Weak"
    },
    password_too_short: "Password must be at least 8 characters long",
    password_case_required: "Password must contain both uppercase and lowercase letters",
    password_number_required: "Password must contain at least one number"
  },
  menu: {
    formulas: "Formulas",
    problems: "Problems",
    onlineExam: "Online Exam",
    competitions: "Competitions",
    summary: "Summary",
    geometry: "Geometry",
    algebra: "Algebra",
    numbers: "Number Theory",
    countingAndProbability: "Counting & Probability",
    problemSolving: "Problem Solving",
    pastPapers: "Past Papers"
  },
  profile: {
    userProfile: "User Profile",
    logout: "Logout"
  },
  login: {
    title: "Math++",
    subtitle: "Mathematics as the boat, algorithm as the paddle",
    accountLogin: "Account Login",
    phoneLogin: "Phone Login",
    enterUsername: "Please enter username",
    enterPassword: "Please enter password",
    enterPhone: "Please enter phone number",
    enterCode: "Please enter verification code",
    rememberMe: "Remember me",
    forgotPassword: "Forgot Password",
    getCode: "Get Code",
    resendCode: "Resend in {seconds} seconds",
    otherLogin: "Other Login Methods",
    register: "Register",
    login: "Login",
    phoneError: "Invalid phone number format",
    competitions: "Competitions",
    invalidToken: "Login failed: Invalid token",
    invalidCredentials: "Invalid username or password",
    serverError: "Login service unavailable",
    verificationCodeSent: "Verification code sent: 1234"
  },
  exam: {
    title: "Math Certification Exam",
    description: "Exam Description",
    instructions: {
      fullscreen: "The exam will automatically enter fullscreen mode",
      fullscreenDesc: "To ensure exam fairness, the exam will automatically enter fullscreen mode. You will need to confirm before exiting fullscreen.",
      totalQuestions: "This exam contains 25 questions, with a time limit of 75 minutes",
      scoring: "Each question is worth 5 points, total score 125",
      timeLimit: "Please complete all questions within the time limit",
      autoSubmit: "The system will automatically submit when time is up"
    },
    start: "Start Exam",
    loading: "Loading exam questions...",
    loadError: "Failed to load exam questions, please try again",
    reload: "Reload",
    question: "Question {num} (5 points)",
    answered: "Answered",
    unanswered: "Unanswered",
    navigation: "Question Navigation",
    completed: "{answered}/{total} Completed",
    examInfo: "Exam Information",
    timeRemaining: "Time Remaining",
    progress: "Progress",
    duration: "Duration",
    submit: "Submit",
    continue: "Continue",
    next: "Next",
    prev: "Previous",
    confirmSubmit: {
      title: "Confirm Submission",
      content: "You are about to submit the exam. You cannot modify answers after submission. Are you sure?",
      ok: "Submit",
      cancel: "Continue Exam"
    },
    confirmExit: {
      title: "Confirm Exit Fullscreen",
      content: "The exam is not finished. Exiting fullscreen mode may be considered a violation.",
      ok: "Exit",
      cancel: "Continue Exam",
      warning: "Warning",
      description: "The exam is not finished. Exiting fullscreen mode may be considered a violation."
    },
    navigationDrawer: "Question Navigation",
    infoDrawer: "Exam Information"
  },
  problems: {
    number: "Number",
    question: "Question",
    difficulty: "Difficulty",
    actions: "Actions",
    filter: {
      solved: "Solved",
      unsolved: "Unsolved"
    },
    status: {
      solved: "Solved",
      unsolved: "Not solved"
    },
    close: "Close",
    submit: "Submit",
    correct: "Correct",
    incorrect: "Incorrect"
  }
}

export default englishTranslations;
