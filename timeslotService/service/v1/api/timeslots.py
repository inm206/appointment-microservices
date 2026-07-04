# -*- coding: utf-8 -*-
from __future__ import absolute_import, print_function

from flask import request, g, make_response, jsonify

from . import Resource
from .. import schemas


# appointments = {0: [{'date': '01/04/2019', 'time': '9:00am', 'appointment_id': 'ae523'},
#                     {'date': '01/04/2019', 'time': '10:00am', 'appointment_id': 'as34f'}],
#                 1: [{'date': '01/04/2019', 'time': '9:00am', 'appointment_id': 'ter23'},
#                     {'date': '01/04/2019', 'time': '10:00am', 'appointment_id': 'dfae5'}]
#                 }

with open("./v1/api/appointments.txt", "r") as db:
    db_str = db.read()
    appointments = eval(db_str)
print(appointments)

with open("./v1/api/dentists.txt", "r") as db:
    db_str = db.read()
    dentists = eval(db_str)


class Timeslots(Resource):

    def get(self):
        date = request.args.get('date')
        print(date)
        resp = []
        present = []
        name = ''
        for i in appointments:
            available = ['9:00am', '10:00am', '11:00am', '12:00pm', '1:00pm', '2:00pm', '3:00pm', '4:00pm']
            for j in appointments[i]:
                if j['date'] == date:
                    available.remove(str(j['time']))
            for k in dentists:
                if k['id'] == i:
                    name = k['name']
                    present.append(i)
            resp.append({'doctor_id': i, 'doctor': name, 'date': date, 'available': available})
        for i in dentists:
            if i['id'] not in present:
                available = ['9:00am', '10:00am', '11:00am', '12:00pm', '1:00pm', '2:00pm', '3:00pm', '4:00pm']
                resp.append({'doctor_id': i['id'], 'doctor': i['name'], 'date': date, 'available': available})
        print(resp)
        return make_response(str(resp), 200)
