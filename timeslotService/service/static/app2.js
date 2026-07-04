// Function to add text from bot
function addBotItem(text) {
  const appContent = document.querySelector(".app-content");
  appContent.innerHTML += '<div class="item-container item-container-bot"><div class="item"><p>' + text + '</p></div></div>';
  appContent.scrollTop = appContent.scrollHeight; // scroll to bottom
}

// Function to add text from user
function addUserItem(text) {
  const appContent = document.querySelector(".app-content");
  appContent.innerHTML += '<div class="item-container item-container-user"><div class="item"><p>' + text + '</p></div></div>';
  appContent.scrollTop = appContent.scrollHeight; // scroll to bottom
}

// Function to add current time to top of chat window
function displayCurrentTime() {
  const timeContent = document.querySelector(".time-indicator-content");
  const d = new Date();
  const s = d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  timeContent.innerHTML = s;
}

// Sleep function
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Function to handle input from user
async function handler(message) {
  if (localStorage.getItem('redirect') == 'true') {
        // Deal with appointment context after listing available dentists
      if(localStorage.getItem('gotDentistList') == 'true') {
        let regex = /[Dd]r. (\w+)/;
        let found = regex.exec(message);
        let doctor = 'Dr. ' + found[1];
        getDentists(true, doctor);
        await sleep(1700);
        // Provided dentist name found
        if (localStorage.getItem('doctor404') == null) {
            let date = localStorage.getItem('date');
            let resp = 'This is the availability for ' + doctor + ' on ' + date + ':';
            addBotItem(resp);
            getTimeslots(date, true, doctor);
            localStorage.setItem('doctor', doctor);
            localStorage.setItem('gotDentistList', 'false');
            localStorage.setItem('gotDentistAvailability', 'true');
        } else {
            // Provided dentist name not found
            localStorage.removeItem('doctor404');
        }
    }

      // Make appointment
    else if(localStorage.getItem('gotDentistAvailability') == 'true' && localStorage.getItem('gotDentistList') == 'false') {
        let doctor_id = localStorage.getItem('doctor_id');
        let date = localStorage.getItem('date');
        // let time = message;
        makeAppointment(doctor_id, date, message);
    }
    // Waiting for appointment id
    else if (localStorage.getItem('pre_confirmation') == 'true') {
        localStorage.setItem('apt_id', message);
        localStorage.removeItem('pre_confirmation');
        let resp = 'Are you sure you want to cancel your appointment? Respond yes or no';
        addBotItem(resp);
        localStorage.setItem('confirmation', 'true');
    }

    // Confirm appointment cancellation
    else if (localStorage.getItem('confirmation') == 'true') {
        if (message.toLowerCase() == 'yes') {
            let apt_id = localStorage.getItem('apt_id');
            cancelAppointment(apt_id);
            localStorage.clear()
        } else {
            let resp = 'Your appointment remains unchanged';
            addBotItem(resp);
            localStorage.clear()
        }
      }
  } else {
      toWit(message);
  }
}

// Function to get intent from Wit.ai
function toWit(message) {
  let append = encodeURIComponent(message);
  const url = 'https://api.wit.ai/message?v=20190401&q=' + append;
        const params = {
            method: 'POST',
            headers: {
                "Content-Type": "application/json; charset=UTF-8",
                "Authorization": "Bearer 3YDMAMMJOD7TVQECUDGPXZVAG7XRVSJC"
            }
        };

      fetch(url, params)
          .then(data=>{return data.json()})
          .then(res=>{
            console.log(res);

              // Handle greetings
            if ("greetings" in res["entities"]) {
              let resp = "Hello there! I can help you make an appointment with a dentist. You can ask about the" +
                  " available dentists, get details about a particular dentist, as well as available timeslots. " +
                  "You can also cancel an existing appointment.";
              addBotItem(resp);
            }

            // List dentists
            else if ("dentists" in res["entities"]) {
              getDentists(false);
            }

            // Handle dates
            else if ("datetime" in res["entities"]) {
                let date = res["entities"]["datetime"][0]["values"][0]["value"];
                date = date.substring(0,10);
                localStorage.setItem('date', date);
                localStorage.setItem('redirect', 'true');
                localStorage.setItem('gotDentistList', 'true');
                let resp = 'Please select your preferred dentist. These are the available dentists:';
                addBotItem(resp);
                getDentists(false);

                // getTimeslots(date, true);

            }

            // Handle timeslots for given date
            else if ("available" in res["entities"]) {
              if ("datetime" in res["entities"]) {
                let date = res["entities"]["datetime"][0]["values"][0]["value"];
                date = date.substring(0,10);
                  getTimeslots(date);

              }
            }

            // Handle appointment cancellation
            else if ("cancel" in res["entities"]) {
                let regex = /appointment ([a-z0-9]{5})/;
                let found = regex.exec(res["_text"]);

                if (found == null) {
                    let resp = 'What is your appointment id?';
                    addBotItem(resp);
                    localStorage.setItem('redirect', 'true');
                    localStorage.setItem('pre_confirmation', 'true');
                } else {
                    let apt_id = found[1];
                    let resp = 'Are you sure you want to cancel your appointment? Respond yes or no';
                    addBotItem(resp);
                    localStorage.setItem('redirect', 'true');
                    localStorage.setItem('confirmation', 'true');
                    localStorage.setItem('apt_id', apt_id);
                    // cancelAppointment(apt_id);
                }
            }

            // Handle appointment creation request
            else if("appointment" in res["entities"]) {
              // localStorage.setItem('redirect', 'true');
              // let resp = 'Please select your preferred dentist. These are the available dentists:';
              let resp = 'What date would you like the appointment?';
              addBotItem(resp);
              // getDentists(false);
            }

            // Get specific dentist info
            else if ("doctor" in res["entities"]) {
                let regex = /[Dd]r. (\w+)/;
                let found = regex.exec(res["_text"]);
                let doctor = 'Dr. ' + found[1];
                console.log(doctor);
                getDentists(true, doctor);
            }

            // Catch random phrases
            else {
                addBotItem('Command not recognised');
            }
          })
          .catch(error=>console.log(error))
}

// Function to make appointments
function makeAppointment(dentist_id, date, time) {
  let apt_date = encodeURIComponent(date);
  let apt_time = encodeURIComponent(time);
  let doctor = localStorage.getItem('doctor');
  let flag = false;
  const url = 'http://127.0.0.1:5000/v1/timeslots/' + dentist_id + '?appointmentDate=' + apt_date + '&appointmentTime=' + apt_time;

  const params = {
      method: 'POST',
      headers: {
          "Content-Type": "application/json; charset=UTF-8"
      },
      mode: "same-origin"
  };

  fetch(url, params)
      .then(data=>{
          if (!data.ok) {
              flag = true;
          }
          return data.json()
      })
      .then(res=> {
          // Flag to catch 404 response from microservice
          if (flag) {
              let str = 'The timeslot you selected is unavailable. Please select one of the available timeslots: ' +
                  localStorage.getItem('available');
              addBotItem(str)

          } else {
              console.log(res);
              let str = 'Your appointment on ' + res["date"] + ' with ' + doctor + ' at '
                  + res["time"] + ' has been booked. Your appointment id is: ' + res["appointment_id"];
              addBotItem(str);
              str = 'Take note of it as you will need it if you wish to cancel your appointment';
              addBotItem(str);
              localStorage.clear();
          }
          })
      .catch(error=>console.log(error))
}

// Function to cancel appointments
function cancelAppointment(apt_id) {
  let flag = false;
  const url = 'http://127.0.0.1:5000/v1/timeslots/' + apt_id;

  const params = {
      method: 'DELETE',
      headers: {
          "Content-Type": "application/json; charset=UTF-8"
      },
      mode: "same-origin"
  };

  fetch(url, params)
      .then(data=>{
          if (!data.ok) {
              flag = true;
          }
          return data.json();
      })
      .then(res=> {
          if (flag) {
              let str = 'No appointment with provided appointment id found';
              addBotItem(str);
          } else {
              console.log(res);
              let str = 'Your appointment on ' + res["appointment_date"] + ' with ' + res["doctor"] + ' at '
                  + res["appointment_time"] + ' has been cancelled';
              addBotItem(str);
          }
      })
      .catch(error=>console.log(error))
}

// Get dentists list or individual details
function getDentists(individualFlag, doctor='') {
    const url = 'http://127.0.0.1:5001/v1/doctors';

        const params = {
            method: 'GET',
            headers: {
                "Content-Type": "application/json;"
            },
            // mode: "cors"
        };

      fetch(url, params)
          .then(data=>{return data.json()})
          .then(text=>{
            console.log(text);
            let resp = '';
            // For individual dentist
            if (individualFlag) {
                for (let i of text) {
                    if (i["name"].toLowerCase() == doctor.toLowerCase()) {
                        resp += i["name"] + ': Location: ' + i["location"] + ', Specialization: ' + i["specialization"] + '.\n';
                    }
                }
                if (resp == '') {
                    resp += 'No doctor with that name was found';
                    localStorage.setItem('doctor404', 'true');
                }

            } else { // For all dentists
                for (let i of text) {
                    resp += i["name"] + ': Location: ' + i["location"] + '.\n';
                }
            }
            addBotItem(resp);
          })
          .catch(error=>console.log(error))
}

// Function to get available timeslots
function getTimeslots(date, single=false, doctor='') {
  let str = '';
  let append = encodeURIComponent(date);
  const url = 'http://127.0.0.1:5000/v1/timeslots?date=' + append;

        const params = {
            method: 'GET',
            headers: {
                "Content-Type": "application/json; charset=UTF-8"
            },
            mode: "same-origin"
        };

      fetch(url, params)
          .then(data=>{return data.text()})
          .then(text=>{
            console.log(text);
            let res = eval(text);
            if (single) {
                console.log(doctor);
                for (let j = 0; j < res.length; j++) {
                    console.log(res[j]['doctor']);
                    if (res[j]['doctor'] == doctor) {
                        for (let i = 0; i < res[j]['available'].length; i++) {
                            str += res[j]['available'][i];
                            if (i < res[j]['available'].length - 1) {
                                str += ', '
                            }
                        }
                        localStorage.setItem('doctor_id', res[j]['doctor_id']);
                        localStorage.setItem('doctor', doctor);
                    }
                }
                console.log(str);
                localStorage.setItem('available', str);
                // let resp = "Available timeslots on " + date + " are: " + str;
                addBotItem(str);
                addBotItem('Please select one of the above timeslots');
            } else {
                for (let j = 0; j < res.length; j++) {
                    str += '\n\n' + res[j]['doctor'] + ': ';
                    for (let i = 0; i < res[j]['available'].length; i++) {
                        str += res[j]['available'][i];
                        if (i < res[j]['available'].length - 1) {
                            str += ', '
                        }
                        if (i == (res[j]['available'].length - 1)) {
                            str += '. '
                        }
                    }
                }
                console.log(str);
                let resp = "Available timeslots on " + date + " are: " + str;
                addBotItem(resp);
            }

          })
          .catch(error=>console.log(error))
}

document.addEventListener("DOMContentLoaded", function(event) {

  displayCurrentTime();
  localStorage.clear();
  // Initial feedback message.
  addBotItem("Say hello to begin");

  const sendButton = document.getElementById("sendMessage");
  let input = document.getElementById("messageInput");

  // Function to make send button work
  sendButton.addEventListener("click", function(ev) {
    let input = document.getElementById("messageInput");
    let message = input.value;
      // console.log(message);
    input.value = '';
    addUserItem(message);
    handler(message);

  });

  // Function to make enter work same as send button
  input.addEventListener("keyup", function(event) {
      if (event.keyCode === 13) {
          event.preventDefault();
          sendButton.click();
      }
  });

});
