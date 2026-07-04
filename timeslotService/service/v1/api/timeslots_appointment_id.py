# -*- coding: utf-8 -*-
from __future__ import absolute_import, print_function

from flask import request, g, make_response, jsonify

from . import Resource
from .. import schemas
from . import timeslots


class TimeslotsAppointmentId(Resource):

    def delete(self, appointment_id):
        for i in timeslots.appointments:
            for j in timeslots.appointments[i]:
                if j['appointment_id'] == appointment_id:
                    date = j['date']
                    time = j['time']
                    doctor = j['doctor']
                    timeslots.appointments[i].remove(j)
                    with open("./v1/api/appointments.txt", "w") as db:
                        db.write(str(timeslots.appointments))
                    return make_response(jsonify(status='booking cancelled', appointment_date=date, appointment_time=time, doctor=doctor), 200)
        return make_response(jsonify(error='No appointment with provided id found'), 404)
