# Early risk identification v1 question flow

Blue rectangles show pages, grey diamonds show decisions and green documents show the four possible results.

## Main question flow

```mermaid
flowchart TD
  accTitle: Early risk identification questions
  accDescr: After NHS login and consent, people outside the age range, people who have never smoked and people who have only smoked a few times go straight to Check your answers. Current and former smokers give their starting age and any breaks. Only former smokers give their age at quitting.
  start([Start]) --> startPage["Start page"]
  startPage --> signIn["NHS login"]
  signIn --> code["Security code"]
  code --> agreement["Share NHS login information"]
  agreement --> consent{"Agreed?"}
  consent -- No --> declined["Sharing declined"]
  declined --> exit([End])
  consent -- Yes --> terms["Accept terms of use"]
  terms --> dob["Date of birth"]
  dob --> age{"Age 55 to 74?"}
  age -- No --> review["Check your answers"]
  age -- Yes --> tobacco["Tobacco smoking"]
  tobacco --> ever{"Ever smoked<br>tobacco?"}
  ever -- No --> review
  ever -- Yes --> status["Current smoking status"]
  status --> frequency{"Only smoked<br>a few times?"}
  frequency -- Yes --> review
  frequency -- No --> started["Age when you started smoking"]
  started --> former{"Quit smoking?"}
  former -- Yes --> quit["Age when you quit smoking"]
  former -- No --> breaks["Periods when you stopped smoking"]
  quit --> breaks
  breaks --> review
  review -- Submit --> confirmation([Confirmation])

  classDef controlFlow fill:#dbe0e3,stroke:#4c6272,color:#212b32,stroke-width:2px
  classDef process fill:#d7e8f7,stroke:#005eb8,color:#212b32,stroke-width:2px
  linkStyle default stroke:#4c6272,stroke-width:2px
  class start,consent,exit,age,ever,frequency,former,confirmation controlFlow
  class startPage,signIn,code,agreement,declined,terms,dob,tobacco,status,started,quit,breaks,review process
```

People who stopped smoking for periods of a year or longer enter the total number of years on the same page.

**Check your answers** shows only the questions that apply. Changing an answer removes any details that no longer apply and prompts for any missing answers before submission.

## Confirmation

For current smokers, the prototype subtracts the age they started smoking from their current age. For former smokers, it uses the age they quit instead of their current age. It then subtracts the total years they stopped smoking.

```mermaid
flowchart TD
  accTitle: How the prototype selects a confirmation page
  accDescr: Age and smoking history determine the two screening exits. Otherwise, 30 or more years of smoking after breaks leads to the lung scan result and fewer than 30 years leads to the lung health check result.
  submitted([Answers submitted]) --> age{"Age 55 to 74?"}
  age -- No --> ageExit
  ageExit@{ shape: doc, label: "No screening<br>Outside the age range" }
  age -- Yes --> smoking{"Never smoked or only<br>smoked a few times?"}
  smoking -- Yes --> smokingExit
  smokingExit@{ shape: doc, label: "No screening<br>Smoking history" }
  smoking -- No --> duration{"Smoked for 30 years<br>or more after breaks?"}
  duration -- Yes --> higher
  higher@{ shape: doc, label: "Higher risk<br>Book a lung scan" }
  duration -- No --> lower
  lower@{ shape: doc, label: "Lower risk<br>Book a lung health check" }

  classDef controlFlow fill:#dbe0e3,stroke:#4c6272,color:#212b32,stroke-width:2px
  classDef data fill:#d9f3f0,stroke:#00a499,color:#212b32,stroke-width:2px
  linkStyle default stroke:#4c6272,stroke-width:2px
  class submitted,age,smoking,duration controlFlow
  class ageExit,smokingExit,higher,lower data
```
