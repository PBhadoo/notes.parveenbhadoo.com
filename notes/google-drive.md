---
title: Google Drive
order: 9
pinned: false
color: blue
description: Team Drive group and service account generator
---

### Google Group for Sharing Team Drive

* [Open](https://groups.google.com/forum/#!overview)
* Create Group
* Set below settings about who can do what [Image Here](https://cdn.jsdelivr.net/gh/ParveenBhadooOfficial/BhadooJS@master/images/group-settings.PNG)
* Click on Create.
* Then go to [My Groups](https://groups.google.com/forum/#!myforums)
* Open your Group
* Click on Manage Group
* Disallow Posting options
* On Left Panel Click on Group visibility
* Set to Anyone on the Web
* On Left Panel Click on Basic Permissions under Permissons Tab [Image Here](https://cdn.jsdelivr.net/gh/ParveenBhadooOfficial/BhadooJS@master/images/basicpermissions.PNG)
* Set it as you want to.
* Click on Set Welcome Message to Welcome Users to Group.

### Generate SAs for Google Drive

* Enable API [1](https://console.cloud.google.com/apis/library/drive.googleapis.com) and [2](https://console.cloud.google.com/apis/library/iam.googleapis.com) and [3](https://console.cloud.google.com/apis/api/iamcredentials.googleapis.com)

Modified File

````
import errno
import os
import pickle
import sys
import string
import random
from argparse import ArgumentParser
from base64 import b64decode
from glob import glob
from json import loads
from random import choice
from time import sleep

from google.auth.transport.requests import Request
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

SCOPES = ['https://www.googleapis.com/auth/drive', 'https://www.googleapis.com/auth/cloud-platform',
          'https://www.googleapis.com/auth/iam']
project_create_ops = []
current_key_dump = []
sleep_time = 30


# Create count SAs in project
def _create_accounts(service, project, count):
    batch = service.new_batch_http_request(callback=_def_batch_resp)
    for i in range(count):
        aid = _generate_id('aa')
        batch.add(service.projects().serviceAccounts().create(name='projects/' + project, body={'accountId': aid,
                                                                                                'serviceAccount': {
                                                                                                    'displayName': aid}}))
    batch.execute()


# Create accounts needed to fill project
def _create_remaining_accounts(iam, project):
    print('Creating accounts in %s' % project)
    sa_count = len(_list_sas(iam, project))
    while sa_count != 100:
        _create_accounts(iam, project, 100 - sa_count)
        sa_count = len(_list_sas(iam, project))


# Generate a random id
def _generate_id(prefix='az'):
    chars = 'abcdefghijklmnopqrstuvwxyz1234567890'
    return prefix + ''.join(choice(chars) for _ in range(3)) + choice(chars[1:])


# List projects using service
def _get_projects(service):
    return [i['projectId'] for i in service.projects().list().execute()['projects']]


# Default batch callback handler
def _def_batch_resp(id, resp, exception):
    if exception is not None:
        if str(exception).startswith('<HttpError 429'):
            sleep(sleep_time / 100)
        else:
            print(str(exception))


# Project Creation Batch Handler
def _pc_resp(id, resp, exception):
    global project_create_ops
    if exception is not None:
        print(str(exception))
    else:
        for i in resp.values():
            project_create_ops.append(i)


# Project Creation
def _create_projects(cloud, count):
    global project_create_ops
    batch = cloud.new_batch_http_request(callback=_pc_resp)
    new_projs = []
    for i in range(count):
        new_proj = _generate_id('hh') #project ID Prefix
        new_projs.append(new_proj)
        batch.add(cloud.projects().create(body={'project_id': new_proj}))
    batch.execute()

    for i in project_create_ops:
        while True:
            resp = cloud.operations().get(name=i).execute()
            if 'done' in resp and resp['done']:
                break
            sleep(3)
    return new_projs


# Enable services ste for projects in projects
def _enable_services(service, projects, ste):
    batch = service.new_batch_http_request(callback=_def_batch_resp)
    for i in projects:
        for j in ste:
            batch.add(service.services().enable(name='projects/%s/services/%s' % (i, j)))
    batch.execute()


# List SAs in project
def _list_sas(iam, project):
    resp = iam.projects().serviceAccounts().list(name='projects/' + project, pageSize=100).execute()
    if 'accounts' in resp:
        return resp['accounts']
    return []


# Create Keys Batch Handler
def _batch_keys_resp(id, resp, exception):
    global current_key_dump
    if exception is not None:
        current_key_dump = None
        sleep(sleep_time / 100)
    elif current_key_dump is None:
        sleep(sleep_time / 100)
    else:
        current_key_dump.append((
            resp['name'][resp['name'].rfind('/'):],
            b64decode(resp['privateKeyData']).decode('utf-8')
        ))


# Create Keys
def _create_sa_keys(iam, projects, path):
    global current_key_dump
    for i in projects:
        current_key_dump = []
        print('Downloading keys from %s' % i)
        while current_key_dump is None or len(current_key_dump) != 100:
            batch = iam.new_batch_http_request(callback=_batch_keys_resp)
            total_sas = _list_sas(iam, i)
            for j in total_sas:
                batch.add(iam.projects().serviceAccounts().keys().create(
                    name='projects/%s/serviceAccounts/%s' % (i, j['uniqueId']),
                    body={
                        'privateKeyType': 'TYPE_GOOGLE_CREDENTIALS_FILE',
                        'keyAlgorithm': 'KEY_ALG_RSA_2048'
                    }
                ))
            batch.execute()
            if current_key_dump is None:
                print('Redownloading keys from %s' % i)
                current_key_dump = []
            else:
                index = 0
                sa_prefix = _generate_id('new')
                for j in current_key_dump:
                    with open(f'{path}/{sa_prefix}-{index}.json', 'w+') as f:
                        f.write(j[1])
                    index += 1


# Delete Service Accounts
def _delete_sas(iam, project):
    sas = _list_sas(iam, project)
    batch = iam.new_batch_http_request(callback=_def_batch_resp)
    for i in sas:
        batch.add(iam.projects().serviceAccounts().delete(name=i['name']))
    batch.execute()


def serviceaccountfactory(
        credentials='credentials.json',
        token='token_sa.pickle',
        path=None,
        list_projects=False,
        list_sas=None,
        create_projects=None,
        max_projects=100,
        enable_services=None,
        services=['iam', 'drive'],
        create_sas=None,
        delete_sas=None,
        download_keys=None
):
    selected_projects = []
    proj_id = loads(open(credentials, 'r').read())['installed']['project_id']
    creds = None
    if os.path.exists(token):
        with open(token, 'rb') as t:
            creds = pickle.load(t)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(credentials, SCOPES)

            # creds = flow.run_local_server(port=0)
            creds = flow.run_local_server(port=0, open_browser=False)

        with open(token, 'wb') as t:
            pickle.dump(creds, t)

    cloud = build('cloudresourcemanager', 'v1', credentials=creds)
    iam = build('iam', 'v1', credentials=creds)
    serviceusage = build('serviceusage', 'v1', credentials=creds)

    projs = None
    while projs == None:
        try:
            projs = _get_projects(cloud)
        except HttpError as e:
            if loads(e.content.decode('utf-8'))['error']['status'] == 'PERMISSION_DENIED':
                try:
                    serviceusage.services().enable(
                        name='projects/%s/services/cloudresourcemanager.googleapis.com' % proj_id).execute()
                except HttpError as e:
                    print(e._get_reason())
                    input('Press Enter to retry.')
    if list_projects:
        return _get_projects(cloud)
    if list_sas:
        return _list_sas(iam, list_sas)
    if create_projects:
        print("creat projects: {}".format(create_projects))
        if create_projects > 0:
            current_count = len(_get_projects(cloud))
            if current_count + create_projects <= max_projects:
                print('Creating %d projects' % (create_projects))
                nprjs = _create_projects(cloud, create_projects)
                selected_projects = nprjs
            else:
                sys.exit('No, you cannot create %d new project (s).\n'
                         'Please reduce value of --quick-setup.\n'
                         'Remember that you can totally create %d projects (%d already).\n'
                         'Please do not delete existing projects unless you know what you are doing' % (
                             create_projects, max_projects, current_count))
        else:
            print('Will overwrite all service accounts in existing projects.\n'
                  'So make sure you have some projects already.')
            input("Press Enter to continue...")

    if enable_services:
        ste = []
        ste.append(enable_services)
        if enable_services == '~':
            ste = selected_projects
        elif enable_services == '*':
            ste = _get_projects(cloud)
        services = [i + '.googleapis.com' for i in services]
        print('Enabling services')
        _enable_services(serviceusage, ste, services)
    if create_sas:
        stc = []
        stc.append(create_sas)
        if create_sas == '~':
            stc = selected_projects
        elif create_sas == '*':
            stc = _get_projects(cloud)
        for i in stc:
            _create_remaining_accounts(iam, i)
    if download_keys:
        try:
            os.mkdir(path)
        except OSError as e:
            if e.errno == errno.EEXIST:
                pass
            else:
                raise
        std = []
        std.append(download_keys)
        if download_keys == '~':
            std = selected_projects
        elif download_keys == '*':
            std = _get_projects(cloud)
        _create_sa_keys(iam, std, path)
    if delete_sas:
        std = []
        std.append(delete_sas)
        if delete_sas == '~':
            std = selected_projects
        elif delete_sas == '*':
            std = _get_projects(cloud)
        for i in std:
            print('Deleting service accounts in %s' % i)
            _delete_sas(iam, i)


if __name__ == '__main__':
    parse = ArgumentParser(description='A tool to create Google service accounts.')
    parse.add_argument('--path', '-p', default='accounts',
                       help='Specify an alternate directory to output the credential files.')
    parse.add_argument('--token', default='token_sa.pickle', help='Specify the pickle token file path.')
    parse.add_argument('--credentials', default='credentials.json', help='Specify the credentials file path.')
    parse.add_argument('--list-projects', default=False, action='store_true',
                       help='List projects viewable by the user.')
    parse.add_argument('--list-sas', default=False, help='List service accounts in a project.')
    parse.add_argument('--create-projects', type=int, default=None, help='Creates up to N projects.')
    parse.add_argument('--max-projects', type=int, default=100, help='Max amount of project allowed. Default: 100')
    parse.add_argument('--enable-services', default=None,
                       help='Enables services on the project. Default: IAM and Drive')
    parse.add_argument('--services', nargs='+', default=['iam', 'drive'],
                       help='Specify a different set of services to enable. Overrides the default.')
    parse.add_argument('--create-sas', default=None, help='Create service accounts in a project.')
    parse.add_argument('--delete-sas', default=None, help='Delete service accounts in a project.')
    parse.add_argument('--download-keys', default=None, help='Download keys for all the service accounts in a project.')
    parse.add_argument('--quick-setup', default=None, type=int,
                       help='Create projects, enable services, create service accounts and download keys. ')
    parse.add_argument('--new-only', default=False, action='store_true', help='Do not use existing projects.')
    args = parse.parse_args()
    # If credentials file is invalid, search for one.
    if not os.path.exists(args.credentials):
        options = glob('*.json')
        print('No credentials found at %s. Please enable the Drive API in:\n'
              'https://developers.google.com/drive/api/v3/quickstart/python\n'
              'and save the json file as credentials.json' % args.credentials)
        if len(options) < 1:
            exit(-1)
        else:
            i = 0
            print('Select a credentials file below.')
            inp_options = [str(i) for i in list(range(1, len(options) + 1))] + options
            while i < len(options):
                print('  %d) %s' % (i + 1, options[i]))
                i += 1
            inp = None
            while True:
                inp = input('> ')
                if inp in inp_options:
                    break
            if inp in options:
                args.credentials = inp
            else:
                args.credentials = options[int(inp) - 1]
            print('Use --credentials %s next time to use this credentials file.' % args.credentials)
    if args.quick_setup:
        opt = '*'
        if args.new_only:
            opt = '~'
        args.services = ['iam', 'drive']
        args.create_projects = args.quick_setup
        args.enable_services = opt
        args.create_sas = opt
        args.download_keys = opt
    resp = serviceaccountfactory(
        path=args.path,
        token=args.token,
        credentials=args.credentials,
        list_projects=args.list_projects,
        list_sas=args.list_sas,
        create_projects=args.create_projects,
        max_projects=args.max_projects,
        create_sas=args.create_sas,
        delete_sas=args.delete_sas,
        enable_services=args.enable_services,
        services=args.services,
        download_keys=args.download_keys
    )
    if resp is not None:
        if args.list_projects:
            if resp:
                print('Projects (%d):' % len(resp))
                for i in resp:
                    print('  ' + i)
            else:
                print('No projects.')
        elif args.list_sas:
            if resp:
                print('Service accounts in %s (%d):' % (args.list_sas, len(resp)))
                for i in resp:
                    print('  %s (%s)' % (i['email'], i['uniqueId']))
            else:
                print('No service accounts.')

````

* Get Make credentials.json for Desktop App

```
sudo su
wget https://cdn.jsdelivr.net/gh/1337-to/cdn@9.0/gen_sa_accounts.py
````
````
apt install python3-pip
pip3 install google-api-python-client google-auth-httplib2 google-auth-oauthlib
````

````
python gen_sa_accounts.py --quick-setup 1 --new-only -p 1
````

````
python gen_sa_accounts.py --quick-setup 1 --new-only -p 1 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 2 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 3 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 4 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 5 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 6 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 7 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 8 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 9 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 10 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 11 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 12 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 13 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 14 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 15 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 16 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 17 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 18 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 19 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 20 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 21 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 22 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 23 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 24 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 25 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 26 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 27 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 28 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 29 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 30 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 31 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 32 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 33 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 34 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 35 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 36 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 37 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 38 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 39 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 40 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 41 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 42 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 43 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 44 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 45 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 46 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 47 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 48 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 49 && python gen_sa_accounts.py --quick-setup 1 --new-only -p 50
````

````
python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only && python gen_sa_accounts.py --quick-setup 1 --new-only
````

Download Old Keys
````
python3 gen_sa_accounts.py --download-keys project_id
````
All Commands
````
arguments are inside the gen_sa_accounts.py file
````

Line 148, change Index as per needs for file name sequence.

For Windows using PowerShell - Get Emails from 0-99 Projects, saved in emails.txt File

````
$emails = Get-ChildItem .\**.json |Get-Content -Raw |ConvertFrom-Json |Select -ExpandProperty client_email >>emails.txt
````

````
$emails = Get-ChildItem D:\GitLab_Projects\bill\50\**.json |Get-Content -Raw |ConvertFrom-Json |Select -ExpandProperty client_email >>D:\GitLab_Projects\bill\50\emails.txt
````

Get all SAs in Serial Mode

````
pip3 install gdnan
python3
from gdnan import GoogleDrive
a = GoogleDrive("accounts")
CTRL - C 
Done
````

##### 1. Create Service Accounts in existed Project (Recommended Method)
- List your projects ids
```
python3 gen_sa_accounts.py --list-projects
```
- Enable services automatically by this command
```
python3 gen_sa_accounts.py --enable-services $PROJECTID
```
- Create Sevice Accounts to current project
```
python3 gen_sa_accounts.py --create-sas $PROJECTID
```
- Download Sevice Accounts as accounts folder
```
python3 gen_sa_accounts.py --download-keys $PROJECTID
```
