<!-- Scripts -->
<script setup>
import { ref, onMounted } from 'vue';
import SvgIcon from '@jamescoyle/vue-icon';

import {
    mdiPlusCircle,
    mdiSquareEditOutline,
    mdiMenu,
    mdiDelete,
} from '@mdi/js';

import toastr from 'toastr';

import active_hunt from './active_hunt.vue';
import add_hunt from './add_hunt.vue';

import { getHunts, deleteHunt } from '../services/huntService';

// Window states
const open_add_window = ref(false);
const open_active_window = ref(false);

// Currently selected hunt
const create_edit = ref(null);

// Hunts retrieved from SQLite
const hunts = ref([]);

// Toastr configuration
toastr.options = {
    positionClass: 'toast-bottom-right',
};

// Load hunts when the component starts
onMounted(async () => {
    try {
        hunts.value = await getHunts();
        console.log('Hunts loaded:', hunts.value);
    } catch (error) {
        console.error(error);
        toastr.error('Could not load hunts!');
    }
});

/**
 * Opens the Active Hunt Window
 */
function open_active_hunt_window(i) {
    open_active_window.value = true;
    create_edit.value = i;
}

/**
 * Closes the Active Hunt Window
 */
function close_active_hunt_window() {
    open_active_window.value = false;
}

/**
 * Opens the Add Hunt Window
 */
function open_add_hunt_window(i) {
    open_add_window.value = true;
    create_edit.value = i;
}

/**
 * Closes the Add Hunt Window
 */
function close_add_hunt_window() {
    open_add_window.value = false;
}

/**
 * Removes a hunt from SQLite and Vue
 */
async function remove(index) {
    try {
        const hunt = hunts.value[index];

        await deleteHunt(hunt.id);

        hunts.value.splice(index, 1);

        toastr.success('Removed!');
    } catch (error) {
        console.error(error);
        toastr.error('Could not remove hunt!');
    }
}
</script>

<template>
    <v-card>
        <!-- Top Banner -->
        <v-toolbar color="error">
            <v-col class="d-flex justify-center"
                >Pokémon Hunting – Move Counter</v-col
            >

            <!-- Add Button -->
            <v-btn
                elevation="4"
                variant="tonal"
                @click="open_add_hunt_window(true)"
            >
                <svg-icon type="mdi" :path="mdiPlusCircle"></svg-icon>
                New
            </v-btn>
        </v-toolbar>

        <!-- Active Hunt Window -->
        <active_hunt
            v-if="open_active_window"
            :active_ID="create_edit"
            :hunts="hunts"
            @close="close_active_hunt_window"
        ></active_hunt>

        <!-- New Hunt Creation Window -->
        <add_hunt
            v-if="open_add_window"
            :edited_ID="create_edit"
            :hunts="hunts"
            @close="close_add_hunt_window"
        ></add_hunt>

        <div>
            <!-- Actual Hunt Table -->
            <v-data-table class="pa-4">
                <!-- Table Head -->
                <thead>
                    <tr>
                        <th width="70%">Name</th>
                        <th width="10%">Open</th>
                        <th width="10%">Update</th>
                        <th width="10%">Delete</th>
                    </tr>
                </thead>

                <!-- Table Body -->
                <tbody>
                    <tr v-for="(hunt, i) in hunts" :key="i">
                        <!-- Normal Entries -->
                        <td>{{ hunt.name }}</td>
                        <!-- Buttons for Open, Edit, and Delete -->
                        <td>
                            <div class="action-buttons">
                                <div>
                                    <v-btn
                                        color="error"
                                        @click="open_active_hunt_window(i)"
                                    >
                                        <svg-icon
                                            type="mdi"
                                            :path="mdiMenu"
                                        ></svg-icon>
                                        Open
                                    </v-btn>
                                </div>
                            </div>
                        </td>
                        <td>
                            <div class="action-buttons">
                                <div>
                                    <v-btn
                                        color="green"
                                        @click="open_add_hunt_window(i)"
                                    >
                                        <svg-icon
                                            type="mdi"
                                            :path="mdiSquareEditOutline"
                                        ></svg-icon>
                                        Update
                                    </v-btn>
                                </div>
                            </div>
                        </td>
                        <td>
                            <div class="action-buttons">
                                <div>
                                    <v-btn color="grey" @click="remove(i)">
                                        <svg-icon
                                            type="mdi"
                                            :path="mdiDelete"
                                        ></svg-icon>
                                        Delete
                                    </v-btn>
                                </div>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </v-data-table>
        </div>
    </v-card>
</template>

<style>
button {
    width: 125px;
}
</style>
