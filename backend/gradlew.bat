@echo off
set DIRNAME=%~dp0
set APP_HOME=%DIRNAME%
set CLASSPATH=%APP_HOME%gradle\wrapper\gradle-wrapper.jar

if not exist "%CLASSPATH%" (
  where gradle >nul 2>nul
  if errorlevel 1 goto no_gradle
  gradle %*
  exit /b %ERRORLEVEL%
  :no_gradle
  echo Gradle wrapper jar not found at %CLASSPATH% and no local gradle command is available. Use Docker to build this project.
  exit /b 1
)

java -classpath "%CLASSPATH%" org.gradle.wrapper.GradleWrapperMain %*
