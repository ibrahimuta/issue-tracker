package com.issuetracker.notifications

import io.micronaut.runtime.Micronaut

fun main(args: Array<String>) {
    Micronaut.build()
        .args(*args)
        .packages("com.issuetracker.notifications")
        .start()
}
