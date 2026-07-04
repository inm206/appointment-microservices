# -*- coding: utf-8 -*-
from __future__ import absolute_import, print_function

from flask import request, g, jsonify, make_response

from . import Resource
from .. import schemas
from . import timeslots

import random
import string
# check if available slot before making appointment, persistence, frontend, containers
times = ['9:00am', '10:00am', '11:00am', '12:00pm', '1:00pm', '2:00pm', '3:00pm', '4:00pm']


class TimeslotsId(Resource):

    def post(self, id):
        print(g.args)
        date = request.args.get('appointmentDate')
        time = request.args.get('appointmentTime')
        apt_id = self.ran_gen()
        doctor = ''

        for k in timeslots.dentists:
            if k['id'] == id:
                doctor = k['name']

        print('date', date, 'time', time, 'appointment_id', apt_id)
        if id in timeslots.appointments:
            for i in timeslots.appointments[id]:
                if (i['time'] == time and i['date'] == date) or time not in times:
                    return make_response(jsonify(error='Timeslot unavailable'), 404)

            timeslots.appointments[id].append({'date': date, 'time': time, 'appointment_id': apt_id, 'doctor': doctor})
        else:
            timeslots.appointments[id] = {'date': date, 'time': time, 'appointment_id': apt_id, 'doctor': doctor}
        print(timeslots.appointments)
        with open("./v1/api/appointments.txt", "w") as db:
            db.write(str(timeslots.appointments))
        return make_response(jsonify(date=date, time=time, doctor_id=id, appointment_id=apt_id), 200)

    def ran_gen(self, size=5, chars=string.ascii_lowercase + string.digits):
        return ''.join(random.choice(chars) for x in range(size))