# -*- coding: utf-8 -*-
from __future__ import absolute_import, print_function

from flask import request, g, make_response

from . import Resource
from .. import schemas
from . import doctors
import json


class DoctorsId(Resource):

    def get(self, id):
        json_resp = json.dumps(doctors.dentists[id])
        return make_response(json_resp, 200)
