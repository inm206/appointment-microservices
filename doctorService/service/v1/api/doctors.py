# -*- coding: utf-8 -*-
from __future__ import absolute_import, print_function

from flask import request, g, make_response

from . import Resource
from .. import schemas
import json


dentists = [{"id": 0,
             "name": "Dr. John",
             "location": "Clinic 1",
             "specialization": "Paediatric Dentistry"},
            {"id": 1,
             "name": "Dr. Jane",
             "location": "Clinic 2",
             "specialization": "Orthodontics"},
            {"id": 2,
             "name": "Dr. Eric",
             "location": "Clinic 3",
             "specialization": "Oral Surgery"},
            {"id": 3,
             "name": "Dr. Lisa",
             "location": "Clinic 4",
             "specialization": "Prosthodontics"},
            ]


class Doctors(Resource):

    def get(self):
        dentist_list = []
        for i in dentists:
            dentist_list.append(i)
        json_resp = json.dumps(dentist_list)

        return make_response(json_resp, 200)
